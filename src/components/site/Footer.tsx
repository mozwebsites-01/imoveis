import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { Logo } from "../Logo";
import { NewsletterForm } from "../forms/NewsletterForm";
import type { Settings } from "@/lib/settings";

const SOCIAL: [keyof Settings, string][] = [["facebook","Facebook"],["instagram","Instagram"],["linkedin","LinkedIn"],["tiktok","TikTok"],["youtube","YouTube"]];

export function Footer({ s }: { s: Settings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-[#161616] text-white/70">
      <div className="container-x grid gap-12 py-20 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light className="h-14 w-auto" />
          <p className="mt-6 max-w-xs text-sm leading-relaxed">{s.footerText}</p>
          <p className="mt-4 font-serif italic text-blush">{s.slogan}</p>
          {SOCIAL.some(([k]) => s[k]) && (
            <ul className="mt-6 flex flex-wrap gap-4 text-sm">
              {SOCIAL.filter(([k]) => s[k]).map(([k, l]) => <li key={k}><a href={s[k]} target="_blank" rel="noopener noreferrer" className="hover:text-white">{l}</a></li>)}
            </ul>
          )}
        </div>
        <FooterCol title="Links rápidos" links={[["Comprar","/comprar"],["Alugar","/alugar"],["Vender","/vender"],["Todos os imóveis","/imoveis"],["Sobre Nós","/sobre-nos"],["Contactos","/contactos"]]} />
        <FooterCol title="Categorias" links={[["Moradias","/categorias/moradias"],["Apartamentos","/categorias/apartamentos"],["Terrenos","/categorias/terrenos"],["Escritórios","/categorias/escritorios"],["Lojas","/categorias/lojas"],["Armazéns","/categorias/armazens"],["Condomínios","/categorias/condominios"],["Empreendimentos","/categorias/empreendimentos"]]} />
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Contactos</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-coral" />{s.address}</li>
            {s.phone && <li className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0 text-coral" /><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="hover:text-white">{s.phone}</a></li>}
            {s.email && <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-coral" /><a href={`mailto:${s.email}`} className="hover:text-white">{s.email}</a></li>}
            {s.hours && <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-coral" />{s.hours}</li>}
          </ul>
          <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-white">Newsletter</h3>
          <p className="mt-2 text-sm">Receba novidades e novos imóveis.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs md:flex-row md:items-center md:justify-between">
          <p>© {year} {s.companyName}. Todos os direitos reservados. · Imagens ilustrativas: <a href="https://www.freepik.com" target="_blank" rel="noopener" className="underline hover:text-white">Freepik</a></p>
          <ul className="flex flex-wrap gap-5">
            <li><Link href="/legal/privacidade" className="hover:text-white">Política de privacidade</Link></li>
            <li><Link href="/legal/termos" className="hover:text-white">Termos e condições</Link></li>
            <li><Link href="/legal/cookies" className="hover:text-white">Cookies</Link></li>
            <li><Link href="/legal/publicacao" className="hover:text-white">Condições de publicação</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">{title}</h3>
      <ul className="mt-5 space-y-2.5 text-sm">{links.map(([l, h]) => <li key={h}><Link href={h} className="hover:text-white">{l}</Link></li>)}</ul>
    </div>
  );
}
