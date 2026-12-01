import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
export function Pagination({ page, pages, sp, base }: { page: number; pages: number; sp: Record<string, string | string[] | undefined>; base: string }) {
  if (pages <= 1) return null;
  const href = (n: number) => { const q = new URLSearchParams(); for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && k !== "pagina") q.set(k, v); if (n > 1) q.set("pagina", String(n)); return `${base}?${q}`; };
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav aria-label="Paginação" className="mt-14 flex items-center justify-center gap-1">
      {page > 1 && <Link href={href(page - 1)} className="grid size-10 place-items-center border border-line hover:border-ink" aria-label="Anterior"><ChevronLeft className="size-4" /></Link>}
      {nums.map((n, i) => (
        <span key={n} className="flex">
          {i > 0 && nums[i - 1] !== n - 1 && <span className="grid size-10 place-items-center text-muted">…</span>}
          <Link href={href(n)} aria-current={n === page ? "page" : undefined} className={cn("grid size-10 place-items-center border text-sm", n === page ? "border-ink bg-ink text-white" : "border-line hover:border-ink")}>{n}</Link>
        </span>
      ))}
      {page < pages && <Link href={href(page + 1)} className="grid size-10 place-items-center border border-line hover:border-ink" aria-label="Seguinte"><ChevronRight className="size-4" /></Link>}
    </nav>
  );
}
