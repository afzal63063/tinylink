import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function isValidCode(code: string) {
  return /^[A-Za-z0-9]{6,8}$/.test(code);
}

export async function GET() {
  const links = await prisma.link.findMany({
    orderBy: { createdAt: "desc" },
    select: { code: true, target: true, clicks: true, lastClicked: true },
  });
  return NextResponse.json(links);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const target = String(body.target || "").trim();
    let code = body.code ? String(body.code).trim() : "";

    if (!target) {
      return NextResponse.json({ error: "Target URL is required" }, { status: 400 });
    }

    // simple URL validation
    try {
      new URL(target);
    } catch {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }

    // if code provided validate format
    if (code && !isValidCode(code)) {
      return NextResponse.json({ error: "Code must be 6–8 letters or numbers" }, { status: 400 });
    }

    // If no code provided, generate one (simple random)
    if (!code) {
      const gen = () => Math.random().toString(36).slice(2, 8); // 6 chars
      let tries = 0;
      do {
        code = gen();
        tries++;
      } while ((await prisma.link.findUnique({ where: { code } })) && tries < 5);
      if (await prisma.link.findUnique({ where: { code } })) {
        // fallback
        code = `${Date.now().toString(36).slice(-6)}`;
      }
    }

    // ensure uniqueness
    const exists = await prisma.link.findUnique({ where: { code } });
    if (exists) {
      return NextResponse.json({ error: "Code already exists" }, { status: 409 });
    }

    const newLink = await prisma.link.create({
      data: { code, target },
      select: { code: true, target: true, clicks: true, lastClicked: true },
    });

    return NextResponse.json(newLink, { status: 201 });
  } catch (err) {
    console.error("POST /api/links error", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

