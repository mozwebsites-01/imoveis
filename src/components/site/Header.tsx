"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Menu, Search, X, ChevronDown, Scale } from "lucide-react";
import { Logo } from "../Logo";
import { useList } from "../store";
import { cn } from "@/lib/utils";

const CATS = [["Moradias","moradias"],["Apartamentos","apartamentos"],["Terrenos","terrenos"],["Escritórios","escritorios"],["Lojas","lojas"],["Armazéns","armazens"],["Condomínios","condominios"],["Empreendimentos","empreendimentos"]];
const NAV = [
  { href: "/", label: "Início" },
  { href: "/comprar", label: "Comprar", tipo: "venda" },
  { href: "/alugar", label: "Alugar", tipo: "aluguer" },
  { href: "/vender", label: "Vender" },
  { href: "/imoveis", label: "Imóveis" },
  { href: "/sobre-nos", label: "Sobre Nós" },
  { href: "/contactos", label: "Contactos" },
];

const HERO_PAGES = ["/", "/comprar", "/alugar", "/vender", "/sobre-nos", "/contactos"];
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const path = usePathname();
  const fav = useList("fav"), cmp = useList("compare");
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) { setLastPath(path); setOpen(false); setSearchOpen(false); }
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  const solid = !HERO_PAGES.includes(path) || scrolled || open;
  const iconCls = cn("relative grid size-10 place-items-center transition-colors", solid ? "text-ink hover:text-brand" : "text-white hover:text-blush");

  return (
    <>
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-300", solid ? "bg-white/95 backdrop-blur border-b border-line" : "bg-transparent")}>
      <div className={cn("container-x flex items-center gap-6 transition-all", solid ? "h-[72px]" : "h-[92px]")}>
        <Logo light={!solid} className={cn("w-auto transition-all", solid ? "h-10" : "h-12")} />
        <nav aria-label="Principal" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => {
              const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
              return (
                <li key={n.href} className="group relative">
                  <Link href={n.href} className={cn("flex items-center gap-1 px-3 py-2 text-[13.5px] font-medium transition-colors",
                    solid ? "text-ink/80 hover:text-ink" : "text-white/90 hover:text-white", active && (solid ? "text-brand" : "text-white"))}>
                    {n.label}{n.tipo && <ChevronDown className="size-3.5 opacity-60" />}
                  </Link>
                  {active && <span className={cn("absolute inset-x-3 -bottom-0.5 h-px", solid ? "bg-brand" : "bg-white")} />}
                  {n.tipo && (
                    <div className="invisible absolute left-0 top-full w-56 translate-y-1 pt-2 opacity-0 transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                      <ul className="card py-2 shadow-[0_12px_40px_-12px_rgba(0,0,0,.18)]">
                        {CATS.map(([l, s]) => (
                          <li key={s}><Link href={`/imoveis?tipo=${n.tipo}&categoria=${s}`} className="block px-4 py-2 text-sm text-ink/80 hover:bg-paper hover:text-brand">{l}</Link></li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="ml-auto flex items-center xl:ml-2">
          <button className={iconCls} aria-label="Pesquisar" onClick={() => setSearchOpen((v) => !v)}><Search className="size-[18px]" /></button>
          <Link href="/comparar" className={cn(iconCls, "hidden sm:grid")} aria-label="Comparar imóveis">
            <Scale className="size-[18px]" />{cmp.list.length > 0 && <Badge n={cmp.list.length} />}
          </Link>
          <Link href="/favoritos" className={iconCls} aria-label="Favoritos">
            <Heart className="size-[18px]" />{fav.list.length > 0 && <Badge n={fav.list.length} />}
          </Link>
          <Link href="/vender" className={cn("btn ml-3 hidden h-10 px-4 text-[13px] lg:inline-flex", solid ? "bg-brand text-white hover:bg-brand-dark" : "bg-white text-ink hover:bg-blush")}>Anunciar imóvel</Link>
          <button className={cn(iconCls, "xl:hidden")} aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {searchOpen && (
        <form action="/imoveis" className="border-t border-line bg-white">
          <div className="container-x flex h-16 items-center gap-3">
            <Search className="size-4 text-muted" />
            <input autoFocus name="q" placeholder="Pesquisar por título, referência (IMO-000001) ou bairro…" className="h-full flex-1 bg-transparent text-sm outline-none" aria-label="Pesquisa" />
            <button className="btn-primary h-9">Pesquisar</button>
          </div>
        </form>
      )}
    </header>
    {/* Menu mobile — fora do header para não ser cortado pelo backdrop-blur */}
    <div className={cn("fixed inset-0 z-[60] xl:hidden", open ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!open}>
      <div className={cn("absolute inset-0 bg-ink/50 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
      <nav aria-label="Menu móvel" className={cn("absolute right-0 top-0 flex h-dvh w-full max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out", open ? "translate-x-0" : "translate-x-full")}>
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-line px-6">
          <Logo className="h-10 w-auto" />
          <button className="grid size-10 place-items-center text-ink hover:text-brand" aria-label="Fechar menu" onClick={() => setOpen(false)}><X className="size-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <ul className="divide-y divide-line">
            {NAV.map((n) => {
              const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link href={n.href} className={cn("flex items-center justify-between py-4 font-display text-lg font-medium", active ? "text-brand" : "text-ink")}>
                    {n.label}<ChevronDown className="size-4 -rotate-90 opacity-40" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link href="/favoritos" className="flex items-center justify-center gap-2 rounded-lg border border-line py-3 text-sm font-medium"><Heart className="size-4" />Favoritos ({fav.list.length})</Link>
            <Link href="/comparar" className="flex items-center justify-center gap-2 rounded-lg border border-line py-3 text-sm font-medium"><Scale className="size-4" />Comparar ({cmp.list.length})</Link>
          </div>
        </div>
        <div className="shrink-0 border-t border-line p-6">
          <Link href="/vender" className="btn-primary w-full">Anunciar imóvel</Link>
        </div>
      </nav>
    </div>
    </>
  );
}
function Badge({ n }: { n: number }) {
  return <span className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">{n}</span>;
}
