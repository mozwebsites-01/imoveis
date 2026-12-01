import "server-only";
import { headers } from "next/headers";
// Rate limiting em memória (por instância). Em produção multi-instância, substituir por Redis.
const hits = new Map<string, { n: number; t: number }>();
export async function rateLimit(bucket: string, max = 5, windowMs = 60_000) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  const k = `${bucket}:${ip}`, now = Date.now(), e = hits.get(k);
  if (!e || now - e.t > windowMs) { hits.set(k, { n: 1, t: now }); return true; }
  e.n++;
  return e.n <= max;
}
