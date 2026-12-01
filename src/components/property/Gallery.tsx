"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut, Expand } from "lucide-react";
import { cn } from "@/lib/utils";

export function Gallery({ images, title }: { images: { url: string; alt: string | null }[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const n = images.length;
  const go = useCallback((d: number) => { setZoom(false); setOpen((i) => (i == null ? i : (i + d + n) % n)); }, [n]);
  useEffect(() => {
    if (open == null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    document.body.style.overflow = "hidden"; window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [open, go]);
  if (!n) return null;
  const img = (i: number, cls: string, sizes: string, priority = false) => (
    <button key={i} onClick={() => setOpen(i)} className={cn("group relative overflow-hidden bg-paper", cls)} aria-label={`Abrir fotografia ${i + 1} de ${n}`}>
      <Image src={images[i].url} alt={images[i].alt || title} fill sizes={sizes} priority={priority} unoptimized={images[i].url.endsWith(".svg")} className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
    </button>
  );
  return (
    <>
      <div className="grid gap-2 md:grid-cols-4 md:grid-rows-2 md:h-[560px]">
        {img(0, "aspect-[4/3] md:aspect-auto md:col-span-2 md:row-span-2", "(max-width:768px) 100vw, 50vw", true)}
        {images.slice(1, 5).map((_, k) => img(k + 1, "hidden md:block", "25vw"))}
      </div>
      <button onClick={() => setOpen(0)} className="btn-outline mt-3"><Expand className="size-4" />Ver as {n} fotografias</button>
      {open != null && (
        <div role="dialog" aria-modal aria-label="Galeria" className="fixed inset-0 z-[80] flex flex-col bg-black/95 text-white">
          <div className="flex items-center justify-between p-4 text-sm">
            <span>{open + 1} / {n}</span>
            <div className="flex gap-2">
              <button onClick={() => setZoom((z) => !z)} className="grid size-10 place-items-center hover:bg-white/10" aria-label={zoom ? "Reduzir" : "Ampliar"}>{zoom ? <ZoomOut /> : <ZoomIn />}</button>
              <button onClick={() => setOpen(null)} className="grid size-10 place-items-center hover:bg-white/10" aria-label="Fechar"><X /></button>
            </div>
          </div>
          <div className="relative flex-1 overflow-auto">
            <div className={cn("relative mx-auto h-full transition-all", zoom ? "w-[200%] max-w-none" : "w-full max-w-6xl")}>
              <Image src={images[open].url} alt={images[open].alt || title} fill sizes="100vw" unoptimized={images[open].url.endsWith(".svg")} className="object-contain" />
            </div>
            <button onClick={() => go(-1)} className="fixed left-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center bg-white/10 hover:bg-white/20" aria-label="Anterior"><ChevronLeft /></button>
            <button onClick={() => go(1)} className="fixed right-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center bg-white/10 hover:bg-white/20" aria-label="Seguinte"><ChevronRight /></button>
          </div>
          <div className="flex gap-2 overflow-x-auto p-3">
            {images.map((im, i) => (
              <button key={i} onClick={() => { setOpen(i); setZoom(false); }} className={cn("relative h-16 w-24 shrink-0 overflow-hidden border-2", i === open ? "border-white" : "border-transparent opacity-60")} aria-label={`Fotografia ${i + 1}`}>
                <Image src={im.url} alt="" fill sizes="96px" unoptimized={im.url.endsWith(".svg")} className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
