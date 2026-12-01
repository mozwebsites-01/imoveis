"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGrid, List, Map } from "lucide-react";
import { cn } from "@/lib/utils";
export function Toolbar({ total }: { total: number }) {
  const sp = useSearchParams(), router = useRouter(), path = usePathname();
  const set = (k: string, v: string) => { const q = new URLSearchParams(sp); if (v) q.set(k, v); else q.delete(k); if (k === "ordem") q.delete("pagina"); router.push(`${path}?${q}`, { scroll: false }); };
  const view = sp.get("vista") || "grelha";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="mr-auto text-sm text-muted" aria-live="polite"><strong className="text-ink">{total}</strong> {total === 1 ? "imóvel encontrado" : "imóveis encontrados"}</p>
      <label className="flex items-center gap-2 text-sm"><span className="text-muted">Ordenar</span>
        <select value={sp.get("ordem") || ""} onChange={(e) => set("ordem", e.target.value)} className="h-10 border border-line bg-white px-2 text-sm">
          <option value="">Mais recentes</option><option value="relevancia">Relevância</option><option value="preco-asc">Preço crescente</option><option value="preco-desc">Preço decrescente</option><option value="area">Maior área</option>
        </select></label>
      <div className="flex border border-line" role="group" aria-label="Modo de visualização">
        {[["grelha", LayoutGrid, "Grelha"], ["lista", List, "Lista"], ["mapa", Map, "Mapa"]].map(([v, I, l]) => {
          const Icon = I as typeof Map;
          return <button key={v as string} onClick={() => set("vista", v === "grelha" ? "" : (v as string))} aria-pressed={view === v} aria-label={l as string}
            className={cn("grid size-10 place-items-center", view === v ? "bg-ink text-white" : "text-ink/70 hover:text-ink")}><Icon className="size-4" /></button>;
        })}
      </div>
    </div>
  );
}
