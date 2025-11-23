import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function readCodeFromParamsOrUrl(params: any, req: Request) {
  // params may be provided by Next; otherwise parse from URL path
  if (params && params.code) return String(params.code);
  try {
    const u = new URL(req.url);
    const parts = u.pathname.split("/");
    return parts[parts.length - 1];
  } catch {
    return "";
  }
}

export async function GET(req: Request, { params }: { params?: { code?: string } }) {
  const code = readCodeFromParamsOrUrl(params, req);
  if (!code) return NextResponse.json({ error: "Missing code" }, { status: 400 });

  const link = await prisma.link.findUnique({ where: { code } });
  if (!link) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(link);
}

export async function DELETE(req: Request, { params }: { params?: { code?: string } }) {
  try {
    const code = readCodeFromParamsOrUrl(params, req);
    if (!code) return NextResponse.json({ error: "Invalid code" }, { status: 400 });

    const exists = await prisma.link.findUnique({ where: { code } });
    if (!exists) {
      return NextResponse.json({ message: "Already deleted" }, { status: 404 });
    }

    await prisma.link.delete({ where: { code } });
    return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
  } catch (err) {
    console.error("DELETE /api/links/[code] error:", err);
    return NextResponse.json({ error: "Server error deleting link" }, { status: 500 });
  }
}
