"use client";
import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import { useList } from "../store";
import { useCards } from "./RecentlyViewed";
import { PropertyCard, CardSkeleton } from "./PropertyCard";
import { formatNumber, formatPrice } from "@/lib/utils";
import { PROPERTY_STATUS } from "@/lib/constants";
import type { Card } from "@/lib/search";

export function FavoritesList() {
  const { list } = useList("fav");
  const cards = useCards(list);
  if (cards === null) return <div className="grid gap-6 sm:grid-cols-3">{[0, 1, 2].map((i) => <CardSkeleton key={i} />)}</div>;
  if (!cards.length) return <Empty text="Ainda não guardou imóveis nos favoritos." />;
  return <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{cards.map((c) => <PropertyCard key={c.id} p={c} />)}</div>;
}
type C = Card & { features: string[] };
export function CompareTable() {
  const cmp = useList("compare");
  const cards = useCards(cmp.list) as C[] | null;
  if (cards === null) return <div className="skeleton h-96" />;
  if (!cards.length) return <Empty text="Adicione imóveis ao comparador através do ícone de balança nos cartões." />;
  const rows: [string, (c: C) => React.ReactNode][] = [
    ["Preço", (c) => <strong>{formatPrice(c.price, c.transaction, c.priceOnRequest)}</strong>], ["Transacção", (c) => (c.transaction === "SALE" ? "Venda" : "Aluguer")],
    ["Localização", (c) => c.location], ["Categoria", (c) => c.category], ["Área", (c) => (c.area ? `${formatNumber(c.area)} m²` : "—")],
    ["Quartos", (c) => c.bedrooms || "—"], ["Casas de banho", (c) => c.bathrooms || "—"], ["Mobilado", (c) => (c.furnished ? "Sim" : "Não")],
    ["Estacionamento", (c) => (c.parking ? `${c.parking} lugar(es)` : "Não")], ["Comodidades", (c) => c.features.join(", ") || "—"],
    ["Disponibilidade", (c) => PROPERTY_STATUS[c.status]],
  ];
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead><tr><th className="w-40" />{cards.map((c) => (
          <th key={c.id} className="p-3 text-left align-top font-normal">
            <div className="relative aspect-[4/3] bg-paper"><Image src={c.image} alt="" fill unoptimized={c.image.endsWith(".svg")} sizes="300px" className="object-cover" />
              <button onClick={() => cmp.toggle(c.id)} aria-label="Remover" className="absolute right-2 top-2 grid size-8 place-items-center bg-white"><X className="size-4" /></button></div>
            <Link href={`/imoveis/${c.slug}`} className="mt-3 block font-semibold hover:text-brand">{c.title}</Link>
          </th>))}</tr></thead>
        <tbody>{rows.map(([l, f]) => (
          <tr key={l} className="border-t border-line"><th scope="row" className="p-3 text-left text-xs font-semibold uppercase tracking-wider text-muted">{l}</th>{cards.map((c) => <td key={c.id} className="p-3 align-top">{f(c)}</td>)}</tr>
        ))}</tbody>
      </table>
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return <div className="border border-dashed border-line py-20 text-center"><p className="text-muted">{text}</p><Link href="/imoveis" className="btn-primary mt-6">Explorar imóveis</Link></div>;
}
