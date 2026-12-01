"use client";
import Link from "next/link";
import { useState } from "react";
import { PropertyCard } from "./PropertyCard";
import type { Card } from "@/lib/search";
import { cn } from "@/lib/utils";
export function FeaturedTabs({ items }: { items: Card[] }) {
  const [t, setT] = useState<"" | "SALE" | "RENT">("");
  const list = items.filter((p) => !t || p.transaction === t);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div><p className="eyebrow">Imóveis em destaque</p><h2 className="mt-3 text-3xl font-bold md:text-[42px]">Seleccionados para si.</h2></div>
        <div role="tablist" className="flex gap-6 border-b border-line">
          {([["", "Todos"], ["SALE", "À venda"], ["RENT", "Para alugar"]] as const).map(([v, l]) => (
            <button key={v} role="tab" aria-selected={t === v} onClick={() => setT(v)} className={cn("relative pb-3 text-sm font-semibold", t === v ? "text-ink" : "text-muted hover:text-ink")}>
              {l}{t === v && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-brand" />}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
      {list.length === 0 && <p className="mt-12 text-muted">Sem imóveis em destaque nesta categoria.</p>}
      <div className="mt-14 text-center"><Link href={`/imoveis?destaque=1${t ? `&tipo=${t === "SALE" ? "venda" : "aluguer"}` : ""}`} className="btn-outline">Ver todos os destaques</Link></div>
    </>
  );
}
