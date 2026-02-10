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
  const { id: portfolioId } = await ctx.params;

  const body = await req.json();
  const name = String(body.name ?? "").trim();

  if (!name) return NextResponse.json({ error: "Missing name" }, { status: 400 });

  // ownership check
  const portfolio = await prisma.portfolio.findFirst({
    where: { id: portfolioId, userId: payload.userId },
    select: { id: true },
  });
  if (!portfolio) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  // auto order = last + 1
  const last = await prisma.section.findFirst({
    where: { portfolioId },
    orderBy: { order: "desc" },
    select: { order: true },
  });
  const nextOrder = (last?.order ?? -1) + 1;

  const section = await prisma.section.create({
    data: { name, order: nextOrder, portfolioId },
  });

  return NextResponse.json({ section }, { status: 201 });
}
