"use client";
import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { moveLead } from "@/lib/admin-actions";
import { LEAD_STAGES } from "@/lib/constants";
import { cn } from "@/lib/utils";

type L = { id: string; name: string; stage: string; goal: string | null; source: string | null; agent: string | null; property: string | null; next: string | null };
export function Kanban({ leads }: { leads: L[] }) {
  const [, start] = useTransition();
  const [items, setItems] = useOptimistic(leads, (cur, { id, stage }: { id: string; stage: string }) => cur.map((l) => (l.id === id ? { ...l, stage } : l)));
  const move = (id: string, stage: string) => start(async () => { setItems({ id, stage }); try { await moveLead(id, stage); } catch (e) { toast.error((e as Error).message); } });
  return (
    <div className="flex gap-3 overflow-x-auto pb-4">
      {LEAD_STAGES.map((s) => {
        const col = items.filter((l) => l.stage === s.key);
        return (
          <div key={s.key} className="w-72 shrink-0 rounded-[4px] bg-white p-3 dark:bg-[#1b1b1b]"
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const id = e.dataTransfer.getData("id"); if (id) move(id, s.key); }}>
            <div className="mb-3 flex items-center justify-between px-1"><h3 className="text-xs font-semibold uppercase tracking-wider">{s.label}</h3><span className="text-xs text-muted">{col.length}</span></div>
            <ul className="min-h-24 space-y-2">
              {col.map((l) => (
                <li key={l.id} draggable onDragStart={(e) => e.dataTransfer.setData("id", l.id)} className="cursor-grab border border-line bg-paper p-3 text-sm active:cursor-grabbing dark:border-white/10 dark:bg-white/5">
                  <Link href={`/admin/crm/${l.id}`} className="font-semibold hover:text-brand">{l.name}</Link>
                  <p className="mt-1 text-xs text-muted">{[l.source, l.property].filter(Boolean).join(" · ")}</p>
                  {l.next && <p className="mt-1 text-xs text-warn">Seguimento: {l.next}</p>}
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-muted">{l.agent ?? "Sem consultor"}</span>
                    <select aria-label="Mover para" value={l.stage} onChange={(e) => move(l.id, e.target.value)} className={cn("max-w-28 bg-transparent text-[11px]")}>{LEAD_STAGES.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}</select>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
