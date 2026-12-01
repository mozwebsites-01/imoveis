import { readFile } from "node:fs/promises";
import path from "node:path";
import { getUser, can } from "@/lib/auth";
/** Serve ficheiros privados (./storage) apenas a utilizadores autorizados. */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const u = await getUser();
  if (!u || !(can(u, "properties.manage") || can(u, "owners.manage"))) return new Response("Não autorizado", { status: 403 });
  const rel = (await params).path.join("/");
  const root = path.join(process.cwd(), "storage");
  const full = path.resolve(root, rel);
  if (!full.startsWith(root + path.sep)) return new Response("Inválido", { status: 400 });
  try {
    const buf = await readFile(full);
    const ext = path.extname(full).slice(1);
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
  } catch { return new Response("Não encontrado", { status: 404 }); }
}
