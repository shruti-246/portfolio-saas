import { redirect } from "next/navigation";
import { getAuthCookie } from "@/lib/auth/cookies";
import { verifyJwt } from "@/lib/auth/jwt";

export async function requireUser() {
  const token = await getAuthCookie();
  if (!token) redirect("/login");
  return verifyJwt(token); // { userId, email, username }
}
