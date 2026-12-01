"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Opt = { slug: string; name: string; province: string };
export function HeroSearch({ categories, locations }: { categories: { slug: string; name: string }[]; locations: Opt[] }) {
  const router = useRouter();
  const [tipo, setTipo] = useState<"venda" | "aluguer">("venda");
  const [prov, setProv] = useState("");
  const provinces = [...new Set(locations.map((l) => l.province))];
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget), q = new URLSearchParams({ tipo });
    for (const [k, v] of fd.entries()) if (v) q.set(k, String(v));
    router.push(`/imoveis?${q}`);
  }
  return (
    <div className="bg-white shadow-[0_30px_60px_-30px_rgba(0,0,0,.35)]">
      <div role="tablist" className="flex border-b border-line">
        {(["venda", "aluguer"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tipo === t} onClick={() => setTipo(t)}
            className={cn("relative px-7 py-4 text-sm font-semibold transition-colors", tipo === t ? "text-ink" : "text-muted hover:text-ink")}>
            {t === "venda" ? "Comprar" : "Alugar"}{tipo === t && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-brand" />}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-[repeat(7,1fr)_auto]">
        <F label="Tipo de imóvel"><select name="categoria" className="sel"><option value="">Todos</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></F>
        <F label="Província"><select name="provincia" className="sel" value={prov} onChange={(e) => setProv(e.target.value)}><option value="">Todas</option>{provinces.map((p) => <option key={p}>{p}</option>)}</select></F>
        <F label="Cidade ou distrito"><select name="localizacao" className="sel"><option value="">Todas</option>{locations.filter((l) => !prov || l.province === prov).map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}</select></F>
        <F label="Bairro"><input name="bairro" className="sel" placeholder="Qualquer" /></F>
        <F label="Preço mínimo (MT)"><input name="precoMin" inputMode="numeric" pattern="[0-9]*" className="sel" placeholder="0" /></F>
        <F label="Preço máximo (MT)"><input name="precoMax" inputMode="numeric" pattern="[0-9]*" className="sel" placeholder="Sem limite" /></F>
        <F label="Quartos"><select name="quartos" className="sel"><option value="">Qualquer</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}</select></F>
        <div className="bg-white p-3 sm:col-span-2 lg:col-span-1"><button className="btn-primary h-full min-h-12 w-full px-6"><Search className="size-4" />Pesquisar imóveis</button></div>
      </form>
      <style>{`.sel{width:100%;background:transparent;font-size:14px;font-weight:500;outline:none;height:24px}`}</style>
    </div>
  );
}
function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block bg-white px-4 py-3"><span className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>{children}</label>;
}
