// server component
import { PrismaClient } from "@prisma/client";
import { redirect } from "next/navigation";

const prisma = new PrismaClient();

export default async function RedirectPage({ params }: { params: { code: string } }) {
  const { code } = params;
  if (!code) {
    // 404 if no code
    throw new Error("Code missing");
  }

  const link = await prisma.link.findUnique({ where: { code } });
  if (!link) {
    // render 404 page — simpler: throw to produce 404
    return new Response("Not found", { status: 404 });
  }

  // increment clicks and update lastClicked (do in background)
  try {
    await prisma.link.update({
      where: { code },
      data: { clicks: { increment: 1 }, lastClicked: new Date() },
    });
  } catch (err) {
    console.error("Error updating clicks:", err);
  }

  // perform redirect (302)
  redirect(link.target);
}
