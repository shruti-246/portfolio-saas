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

function forbidden() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const token = getToken(req);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payload = verifyJwt(token);
  const { id } = await ctx.params;

  const portfolio = await prisma.portfolio.findFirst({
    where: { id, userId: payload.userId },
    include: {
      sections: {
        orderBy: { order: "asc" },
        include: {
          items: { orderBy: { order: "asc" } },
        },
      },
    },
  });

  if (!portfolio) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(portfolio);
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const token = getToken(req);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payload = verifyJwt(token);
  const { id } = await ctx.params;

  const body = await req.json();
  const title = body.title ? String(body.title) : undefined;
  const slug = body.slug ? String(body.slug) : undefined;

  const existing = await prisma.portfolio.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (existing.userId !== payload.userId) return forbidden();

  const updated = await prisma.portfolio.update({
    where: { id },
    data: {
      ...(title ? { title } : {}),
      ...(slug ? { slug } : {}),
    },
  });

  return NextResponse.json({ portfolio: updated });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const token = getToken(req);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payload = verifyJwt(token);
  const { id } = await ctx.params;

  const existing = await prisma.portfolio.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (existing.userId !== payload.userId) return forbidden();

  await prisma.portfolio.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
