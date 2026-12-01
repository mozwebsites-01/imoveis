"use client";
import { useEffect, useState } from "react";
import { useList } from "../store";
import { PropertyCard } from "./PropertyCard";
import type { Card } from "@/lib/search";
export function TrackView({ id }: { id: string }) {
  const r = useList("recent");
  useEffect(() => { const cur = JSON.parse(localStorage.getItem("imoveis:recent") || "[]") as string[]; r.set([id, ...cur.filter((x) => x !== id)].slice(0, 8)); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return null;
}
export function useCards(ids: string[]) {
  const [cards, setCards] = useState<Card[] | null>(null);
  const key = ids.join(",");
  useEffect(() => {
    if (!key) return;
    fetch(`/api/properties?ids=${key}`).then((r) => r.json()).then((d) => setCards(ids.map((i) => d.items.find((c: Card) => c.id === i)).filter(Boolean)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return key ? cards : [];
}
export function RecentlyViewed({ exclude }: { exclude: string }) {
  const { list } = useList("recent");
  const cards = useCards(list.filter((x) => x !== exclude).slice(0, 3));
  if (!cards?.length) return null;
  return (
    <section className="mt-24"><h2 className="text-2xl font-semibold md:text-3xl">Vistos recentemente</h2>
      <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{cards.map((c) => <PropertyCard key={c.id} p={c} />)}</div></section>
  );
}
