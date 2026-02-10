import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth/cookies";

export async function POST() {
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.cookies.delete(AUTH_COOKIE_NAME);
  return res;
}
