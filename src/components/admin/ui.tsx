import Link from "next/link";
import { cn } from "@/lib/utils";
export function AdminPage({ title, crumbs = [], actions, children }: { title: string; crumbs?: [string, string?][]; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <nav aria-label="Breadcrumb" className="text-xs text-muted"><ol className="flex gap-1.5"><li><Link href="/admin" className="hover:text-ink dark:hover:text-white">Painel</Link></li>
        {crumbs.map(([l, h]) => <li key={l} className="flex gap-1.5"><span>/</span>{h ? <Link href={h} className="hover:text-ink dark:hover:text-white">{l}</Link> : <span>{l}</span>}</li>)}</ol></nav>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4"><h1 className="text-2xl font-bold md:text-3xl">{title}</h1><div className="flex flex-wrap gap-2">{actions}</div></div>
      <div className="mt-8">{children}</div>
    </div>
  );
}
export function Panel({ title, children, className, action }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={cn("rounded-[4px] border border-line bg-white dark:border-white/10 dark:bg-[#1b1b1b]", className)}>
      {title && <div className="flex items-center justify-between border-b border-line px-5 py-3.5 dark:border-white/10"><h2 className="text-sm font-semibold">{title}</h2>{action}</div>}
      <div className="p-5">{children}</div>
    </section>
  );
}
export function Stat({ label, value, href }: { label: string; value: number | string; href?: string }) {
  const inner = <><p className="text-xs text-muted">{label}</p><p className="mt-2 font-display text-3xl font-bold">{value}</p></>;
  const cls = "block rounded-[4px] border border-line bg-white p-5 dark:border-white/10 dark:bg-[#1b1b1b]";
  return href ? <Link href={href} className={cn(cls, "hover:border-ink dark:hover:border-white/40")}>{inner}</Link> : <div className={cls}>{inner}</div>;
}
export function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-[4px] border border-line bg-white dark:border-white/10 dark:bg-[#1b1b1b]">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-paper text-left text-xs uppercase tracking-wider text-muted dark:bg-white/5"><tr>{head.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line dark:divide-white/10">{children}</tbody>
      </table>
      {empty && <p className="p-10 text-center text-sm text-muted">Sem registos.</p>}
    </div>
  );
}
export const Td = ({ children, className }: { children?: React.ReactNode; className?: string }) => <td className={cn("px-4 py-3 align-middle", className)}>{children}</td>;
const TONE: Record<string, string> = { ok: "bg-ok/10 text-ok", warn: "bg-warn/10 text-warn", bad: "bg-brand/10 text-brand", neutral: "bg-paper text-ink dark:bg-white/10 dark:text-white" };
export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: keyof typeof TONE }) {
  return <span className={cn("chip", TONE[tone])}>{children}</span>;
}
export function toneFor(status: string): keyof typeof TONE {
  if (["AVAILABLE", "CONFIRMED", "DONE", "APPROVED", "PUBLISHED", "ACCEPTED", "WON"].includes(status)) return "ok";
  if (["CANCELLED", "REJECTED", "LOST", "ARCHIVED"].includes(status)) return "bad";
  if (["PENDING", "RESERVED", "NEGOTIATION", "RESCHEDULED", "REVIEW", "PENDING_INFO", "RECEIVED", "ANALYSIS"].includes(status)) return "warn";
  return "neutral";
}
export const ainput = "h-10 w-full rounded-[3px] border border-line bg-white px-3 text-sm focus:border-ink focus:outline-none dark:border-white/15 dark:bg-[#111] dark:focus:border-white/50";
export const atextarea = "w-full rounded-[3px] border border-line bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none dark:border-white/15 dark:bg-[#111]";
export function AField({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={cn("block", className)}><span className="mb-1 block text-xs font-medium text-muted">{label}</span>{children}</label>;
}
export function SearchForm({ placeholder = "Pesquisar…", q, children }: { placeholder?: string; q?: string; children?: React.ReactNode }) {
  return <form className="mb-5 flex flex-wrap gap-2"><input name="q" defaultValue={q} placeholder={placeholder} className={cn(ainput, "max-w-xs")} />{children}<button className="btn-dark h-10">Filtrar</button></form>;
}
export function APager({ page, pages, params }: { page: number; pages: number; params: Record<string, string | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => `?${new URLSearchParams({ ...Object.fromEntries(Object.entries(params).filter(([, v]) => v)) as Record<string, string>, p: String(p) })}`;
  return <div className="mt-4 flex items-center justify-end gap-2 text-sm">{page > 1 && <Link href={href(page - 1)} className="btn-outline h-9">Anterior</Link>}<span className="text-muted">Página {page} de {pages}</span>{page < pages && <Link href={href(page + 1)} className="btn-outline h-9">Seguinte</Link>}</div>;
}
