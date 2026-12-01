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
  const solid = !HERO_PAGES.includes(path) || scrolled || open;
  const iconCls = cn("relative grid size-10 place-items-center transition-colors", solid ? "text-ink hover:text-brand" : "text-white hover:text-blush");

  return (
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
      {/* Menu lateral mobile */}
      <div className={cn("fixed inset-0 top-[72px] z-40 xl:hidden", open ? "pointer-events-auto" : "pointer-events-none")}>
        <div className={cn("absolute inset-0 bg-ink/40 transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <nav aria-label="Menu móvel" className={cn("absolute right-0 top-0 h-full w-[86%] max-w-sm overflow-y-auto bg-white p-6 transition-transform duration-300", open ? "translate-x-0" : "translate-x-full")}>
          <ul className="divide-y divide-line">
            {NAV.map((n) => <li key={n.href}><Link href={n.href} className="block py-3.5 font-display text-lg font-medium">{n.label}</Link></li>)}
            <li><Link href="/comparar" className="block py-3.5 font-display text-lg font-medium">Comparar ({cmp.list.length})</Link></li>
          </ul>
          <Link href="/vender" className="btn-primary mt-6 w-full">Anunciar imóvel</Link>
        </nav>
      </div>
    </header>
  );
}
function Badge({ n }: { n: number }) {
  return <span className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">{n}</span>;
}
