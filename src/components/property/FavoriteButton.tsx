"use client";
import { Heart, Scale } from "lucide-react";
import { toast } from "sonner";
import { useList } from "../store";
import { cn } from "@/lib/utils";

export function FavoriteButton({ id, className, label = false }: { id: string; className?: string; label?: boolean }) {
  const fav = useList("fav");
  const on = fav.has(id);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      onClick={(e) => { e.preventDefault(); const r = fav.toggle(id); toast(r ? "Adicionado aos favoritos" : "Removido dos favoritos"); }}
      className={cn("inline-flex items-center gap-2 transition-colors", className)}>
      <Heart className={cn("size-[18px]", on ? "fill-brand text-brand" : "")} />{label && (on ? "Nos favoritos" : "Adicionar aos favoritos")}
    </button>
  );
}
export function CompareButton({ id, className, label = false }: { id: string; className?: string; label?: boolean }) {
  const c = useList("compare");
  const on = c.has(id);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? "Remover da comparação" : "Comparar"}
      onClick={(e) => { e.preventDefault(); const r = c.toggle(id, 4); if (r === null) toast.error("Pode comparar até quatro imóveis."); else toast(r ? "Adicionado ao comparador" : "Removido do comparador"); }}
      className={cn("inline-flex items-center gap-2 transition-colors", className)}>
      <Scale className={cn("size-[18px]", on && "text-brand")} />{label && (on ? "No comparador" : "Comparar")}
    </button>
  );
}
