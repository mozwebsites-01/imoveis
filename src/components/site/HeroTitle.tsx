"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
export function HeroTitle({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  const r = useReducedMotion();
  const f = (d: number) => (r ? {} : { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] as const } });
  return (
    <div className="max-w-3xl">
      <motion.p {...f(0.1)} className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-blush"><span className="h-px w-10 bg-blush" />{eyebrow}</motion.p>
      <motion.h1 {...f(0.25)} className="mt-6 text-[44px] font-extrabold uppercase leading-[0.98] tracking-[-0.03em] sm:text-6xl lg:text-[84px]">{title}</motion.h1>
      <motion.p {...f(0.4)} className="mt-7 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">{text}</motion.p>
      <motion.div {...f(0.55)} className="mt-10 flex flex-wrap gap-3">
        <Link href="/imoveis" className="btn-primary h-12 px-7">Explorar imóveis</Link>
        <Link href="/vender" className="btn-ghost-light h-12 px-7">Vender o meu imóvel</Link>
      </motion.div>
    </div>
  );
}
