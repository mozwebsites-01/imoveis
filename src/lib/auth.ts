import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { db } from "./db";

const COOKIE = "imoveis_session";
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || "dev-only-insecure-secret-change-me");

export async function hashPassword(p: string) { return bcrypt.hash(p, 12); }
export async function verifyPassword(p: string, h: string) { return bcrypt.compare(p, h); }

export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(key());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export async function destroySession() { (await cookies()).delete(COOKIE); }

export async function getUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return await db.user.findUnique({ where: { id: String(payload.sub) }, include: { role: { include: { permissions: true } }, agent: true } });
  } catch { return null; }
}
export type SessionUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;

export async function requireUser() {
  const u = await getUser();
  if (!u) redirect("/login");
  return u;
}
/** Valida no servidor que o utilizador tem uma das funções indicadas. */
export async function requireRole(...roles: string[]) {
  const u = await requireUser();
  if (!roles.includes(u.role.key)) redirect(["SUPERADMIN", "ADMIN", "AGENT", "EDITOR"].includes(u.role.key) ? "/admin?erro=permissao" : "/login?erro=permissao");
  return u;
}
export function can(u: SessionUser | null, perm: string) {
  if (!u) return false;
  if (u.role.key === "SUPERADMIN") return true;
  return u.role.permissions.some((p) => p.key === perm);
}
export async function requirePermission(perm: string) {
  const u = await requireUser();
  if (!can(u, perm)) redirect("/admin?erro=permissao");
  return u;
}
