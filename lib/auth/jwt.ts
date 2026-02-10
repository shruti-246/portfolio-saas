import jwt, { SignOptions } from "jsonwebtoken";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in .env`);
  return v;
}

const JWT_SECRET: string = requireEnv("JWT_SECRET");

// Use JWT_EXPIRES_IN (exact name)
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN ?? "7d";

export type JwtPayload = {
  userId: string;
  email: string;
  username: string;
};

export function signJwt(payload: JwtPayload): string {
  const options: SignOptions = { expiresIn: JWT_EXPIRES_IN as SignOptions["expiresIn"] };
  return jwt.sign(payload, JWT_SECRET, options);
}

export function verifyJwt(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}
