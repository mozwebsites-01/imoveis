import Link from "next/link";
import Image from "next/image";
import { BedDouble, Bath, Maximize, MapPin } from "lucide-react";
import { FavoriteButton, CompareButton } from "./FavoriteButton";
import { formatPrice, formatNumber, cn } from "@/lib/utils";
import { PROPERTY_STATUS } from "@/lib/constants";
import type { Card } from "@/lib/search";

export function PropertyCard({ p, layout = "grid", priority = false }: { p: Card; layout?: "grid" | "list"; priority?: boolean }) {
  const list = layout === "list";
  return (
    <article className={cn("group relative overflow-hidden bg-white", list ? "card grid sm:grid-cols-[320px_1fr]" : "")}>
      <Link href={`/imoveis/${p.slug}`} className={cn("relative block overflow-hidden bg-paper", list ? "aspect-[4/3] sm:aspect-auto sm:h-full" : "aspect-[4/3]")}>
        <Image src={p.image} alt={p.title} fill sizes="(max-width:768px) 100vw, (max-width:1280px) 50vw, 400px" priority={priority}
          className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]" unoptimized={p.image.endsWith(".svg")} />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className={cn("chip", p.transaction === "SALE" ? "bg-ink text-white" : "bg-white text-ink")}>{p.transaction === "SALE" ? "Venda" : "Aluguer"}</span>
          {p.featured && <span className="chip bg-brand text-white">Destaque</span>}
          {p.status !== "AVAILABLE" && <span className="chip bg-warn text-white">{PROPERTY_STATUS[p.status]}</span>}
        </div>
        {p.isDemo && <span className="chip absolute bottom-3 left-3 bg-white/90 text-muted">Demonstrativo</span>}
      </Link>
      <div className="absolute right-3 top-3 flex gap-1.5">
        <FavoriteButton id={p.id} className="grid size-9 place-items-center bg-white/95 text-ink hover:text-brand" />
        <CompareButton id={p.id} className="grid size-9 place-items-center bg-white/95 text-ink hover:text-brand" />
      </div>
      <div className={cn("flex flex-col", list ? "p-6" : "pt-5")}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{p.category} · {p.reference}</p>
        <h3 className="mt-2 text-[17px] font-semibold leading-snug"><Link href={`/imoveis/${p.slug}`} className="hover:text-brand after:absolute after:inset-0 after:content-[''] sm:after:hidden">{p.title}</Link></h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted"><MapPin className="size-3.5" />{p.location}</p>
        <p className="mt-3 font-display text-xl font-bold text-ink">{formatPrice(p.price, p.transaction, p.priceOnRequest)}</p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-4 text-[13px] text-ink/75">
          {p.bedrooms > 0 && <li className="flex items-center gap-1.5"><BedDouble className="size-4 text-muted" />{p.bedrooms} quartos</li>}
          {p.bathrooms > 0 && <li className="flex items-center gap-1.5"><Bath className="size-4 text-muted" />{p.bathrooms} WC</li>}
          {p.area && <li className="flex items-center gap-1.5"><Maximize className="size-4 text-muted" />{formatNumber(p.area)} m²</li>}
        </ul>
        {list && <Link href={`/imoveis/${p.slug}`} className="btn-outline mt-5 self-start">Ver detalhes</Link>}
      </div>
    </article>
  );
}
export function CardSkeleton() {
  return <div><div className="skeleton aspect-[4/3]" /><div className="skeleton mt-5 h-3 w-1/3" /><div className="skeleton mt-3 h-5 w-3/4" /><div className="skeleton mt-3 h-5 w-1/3" /></div>;
}
