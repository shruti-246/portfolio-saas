import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME } from "@/lib/auth/cookies";
import { verifyJwt } from "@/lib/auth/jwt";

function getToken(req: Request) {
  const cookieHeader = req.headers.get("cookie") ?? "";
  return cookieHeader
    .split("; ")
    .find((c) => c.startsWith(`${AUTH_COOKIE_NAME}=`))
    ?.split("=")[1];
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const token = getToken(req);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payload = verifyJwt(token);
  const { id: sectionId } = await ctx.params;

  const body = await req.json();
  const title = String(body.title ?? "").trim();
  const content = String(body.content ?? "").trim();

  if (!title || !content) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  // ownership check via section -> portfolio -> userId
  const section = await prisma.section.findFirst({
    where: {
      id: sectionId,
      portfolio: { userId: payload.userId },
    },
    select: { id: true },
  });

  if (!section) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const last = await prisma.sectionItem.findFirst({
    where: { sectionId },
    orderBy: { order: "desc" },
    select: { order: true },
  });
  const nextOrder = (last?.order ?? -1) + 1;

  const item = await prisma.sectionItem.create({
    data: { title, content, order: nextOrder, sectionId },
  });

  return NextResponse.json({ item }, { status: 201 });
}
