"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { BOOL_LABELS } from "./filter-labels";

type O = { slug: string; name: string };
export function Filters({ categories, locations, provinces, lockTipo }: { categories: O[]; locations: (O & { province: string })[]; provinces: string[]; lockTipo?: boolean }) {
  const router = useRouter(), path = usePathname(), sp = useSearchParams();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const g = (k: string) => sp.get(k) ?? "";
  function apply(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget), q = new URLSearchParams();
    for (const k of ["ordem", "vista"]) if (sp.get(k)) q.set(k, sp.get(k)!);
    for (const [k, v] of fd.entries()) if (v) q.set(k, String(v));
    start(() => router.push(`${path}?${q}`, { scroll: false }));
    setOpen(false);
  }
  const count = [...sp.keys()].filter((k) => !["ordem", "vista", "pagina"].includes(k)).length;
  const form = (
    <form onSubmit={apply} key={sp.toString()} className="space-y-5">
      <input name="q" defaultValue={g("q")} placeholder="Palavra-chave ou referência" className="input" aria-label="Palavra-chave" />
      {!lockTipo && (
        <Group label="Tipo de transacção">
          <div className="grid grid-cols-3 gap-1.5 text-sm">
            {[["", "Todos"], ["venda", "Venda"], ["aluguer", "Aluguer"]].map(([v, l]) => (
              <label key={v} className="cursor-pointer"><input type="radio" name="tipo" value={v} defaultChecked={g("tipo") === v} className="peer sr-only" />
                <span className="block border border-line py-2 text-center peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white">{l}</span></label>
            ))}
          </div>
        </Group>
      )}
      {lockTipo && g("tipo") && <input type="hidden" name="tipo" value={g("tipo")} />}
      <Group label="Categoria"><select name="categoria" defaultValue={g("categoria")} className="input"><option value="">Todas</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></Group>
      <Group label="Província"><select name="provincia" defaultValue={g("provincia")} className="input"><option value="">Todas</option>{provinces.map((p) => <option key={p}>{p}</option>)}</select></Group>
      <Group label="Cidade / zona"><select name="localizacao" defaultValue={g("localizacao")} className="input"><option value="">Todas</option>{locations.map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}</select></Group>
      <Group label="Bairro"><input name="bairro" defaultValue={g("bairro")} className="input" placeholder="Qualquer" /></Group>
      <Group label="Preço (MT)"><div className="grid grid-cols-2 gap-2"><input name="precoMin" inputMode="numeric" defaultValue={g("precoMin")} placeholder="Mín." className="input" /><input name="precoMax" inputMode="numeric" defaultValue={g("precoMax")} placeholder="Máx." className="input" /></div></Group>
      <Group label="Área (m²)"><div className="grid grid-cols-2 gap-2"><input name="areaMin" inputMode="numeric" defaultValue={g("areaMin")} placeholder="Mín." className="input" /><input name="areaMax" inputMode="numeric" defaultValue={g("areaMax")} placeholder="Máx." className="input" /></div></Group>
      <div className="grid grid-cols-2 gap-2">
        <Group label="Quartos"><select name="quartos" defaultValue={g("quartos")} className="input"><option value="">Qualquer</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}</select></Group>
        <Group label="Casas de banho"><select name="wc" defaultValue={g("wc")} className="input"><option value="">Qualquer</option>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+</option>)}</select></Group>
      </div>
      <Group label="Estado de conservação"><select name="estado" defaultValue={g("estado")} className="input"><option value="">Qualquer</option><option value="NEW">Novo</option><option value="GOOD">Bom estado</option><option value="RENOVATE">Para renovar</option></select></Group>
      <Group label="Disponibilidade"><select name="disponibilidade" defaultValue={g("disponibilidade")} className="input"><option value="">Qualquer</option><option value="AVAILABLE">Disponível</option><option value="RESERVED">Reservado</option><option value="NEGOTIATION">Em negociação</option></select></Group>
      <Group label="Características">
        <div className="grid grid-cols-2 gap-2 text-sm">
          {Object.entries(BOOL_LABELS).map(([k, l]) => (
            <label key={k} className="flex items-center gap-2"><input type="checkbox" name={k} value="1" defaultChecked={g(k) === "1"} className="size-4 accent-[#C94B49]" />{l}</label>
          ))}
        </div>
      </Group>
      <div className="flex gap-2 pt-2">
        <button className="btn-primary flex-1" disabled={pending}>{pending ? "A filtrar…" : "Aplicar filtros"}</button>
        <button type="button" className="btn-outline" onClick={() => router.push(`${path}${lockTipo && g("tipo") ? `?tipo=${g("tipo")}` : ""}`)}>Limpar</button>
      </div>
    </form>
  );
  return (
    <>
      <aside className="hidden lg:block" aria-label="Filtros">{form}</aside>
      <button onClick={() => setOpen(true)} className="btn-outline lg:hidden"><SlidersHorizontal className="size-4" />Filtros{count > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand text-[10px] text-white">{count}</span>}</button>
      <div className={cn("fixed inset-0 z-[60] lg:hidden", open ? "" : "pointer-events-none")}>
        <div className={cn("absolute inset-0 bg-ink/40 transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <div role="dialog" aria-modal aria-label="Filtros" className={cn("absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto bg-white p-5 transition-transform duration-300", open ? "translate-y-0" : "translate-y-full")}>
          <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">Filtros</h2><button onClick={() => setOpen(false)} aria-label="Fechar"><X /></button></div>
          {form}
        </div>
      </div>
    </>
  );
}
function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><p className="label">{label}</p>{children}</div>;
}
