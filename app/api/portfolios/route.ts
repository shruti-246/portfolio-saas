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

export async function GET(req: Request) {
  const token = getToken(req);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payload = verifyJwt(token);

  const portfolios = await prisma.portfolio.findMany({
    where: { userId: payload.userId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ portfolios });
}

export async function POST(req: Request) {
  const token = getToken(req);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payload = verifyJwt(token);
  const { title, slug } = await req.json();

  if (!title || !slug) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const portfolio = await prisma.portfolio.create({
    data: {
      title,
      slug,
      userId: payload.userId,
    },
  });

  return NextResponse.json({ portfolio }, { status: 201 });
}
