"use client";
import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

/** Botão que executa uma server action após confirmação. */
export function ActionButton({ action, confirm, children, className, success }: { action: () => Promise<unknown>; confirm?: string; children: React.ReactNode; className?: string; success?: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button type="button" disabled={pending} className={cn("disabled:opacity-50", className)}
      onClick={() => { if (confirm && !window.confirm(confirm)) return; start(async () => { try { await action(); if (success) toast.success(success); router.refresh(); } catch (e) { if ((e as Error).message?.includes("NEXT_REDIRECT")) throw e; toast.error((e as Error).message || "Erro"); } }); }}>
      {pending ? "…" : children}
    </button>
  );
}
/** Formulário com toast para acções que devolvem {ok,message}. */
export function StateForm({ action, children, className }: { action: (s: { ok: boolean; message: string } | null, fd: FormData) => Promise<{ ok: boolean; message: string } | null>; children: React.ReactNode; className?: string }) {
  const [state, run, pending] = useActionState(action, null);
  useEffect(() => { if (state?.message) (state.ok ? toast.success : toast.error)(state.message); }, [state]);
  return <form action={run} className={className}><fieldset disabled={pending} className="contents">{children}</fieldset></form>;
}
export function SavedToast({ show, text = "Guardado com sucesso." }: { show: boolean; text?: string }) {
  useEffect(() => { if (show) toast.success(text); }, [show, text]);
  return null;
}
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- lê preferência local após hidratação
  useEffect(() => { const d = localStorage.getItem("imoveis:admin-theme") === "dark"; setDark(d); document.documentElement.classList.toggle("dark", d); }, []);
  return (
    <button type="button" aria-label="Alternar modo escuro" className="grid size-9 place-items-center text-muted hover:text-ink dark:hover:text-white"
      onClick={() => { const d = !dark; setDark(d); localStorage.setItem("imoveis:admin-theme", d ? "dark" : "light"); document.documentElement.classList.toggle("dark", d); }}>
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
/** Reordenação simples de imagens da galeria (setas) com inputs hidden. */
export function ImageOrder({ initial }: { initial: string[] }) {
  const [imgs, setImgs] = useState(initial);
  const move = (i: number, d: number) => setImgs((a) => { const b = [...a]; const j = i + d; if (j < 0 || j >= b.length) return a; [b[i], b[j]] = [b[j], b[i]]; return b; });
  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {imgs.map((u, i) => (
          <li key={u + i} className="relative border border-line dark:border-white/10">
            <input type="hidden" name="images" value={u} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="aspect-[4/3] w-full object-cover" />
            {i === 0 && <span className="chip absolute left-1 top-1 bg-brand text-white">Principal</span>}
            <div className="flex justify-between bg-paper p-1 text-xs dark:bg-white/5">
              <button type="button" onClick={() => move(i, -1)} className="px-2">←</button>
              <button type="button" onClick={() => setImgs((a) => a.filter((_, k) => k !== i))} className="px-2 text-brand">Remover</button>
              <button type="button" onClick={() => move(i, 1)} className="px-2">→</button>
            </div>
          </li>
        ))}
      </ul>
      <input type="text" placeholder="Adicionar URL de imagem e Enter" className="mt-3 h-10 w-full border border-line px-3 text-sm dark:border-white/15 dark:bg-[#111]"
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const v = e.currentTarget.value.trim(); if (v.startsWith("/") || v.startsWith("https://")) { setImgs((a) => [...a, v]); e.currentTarget.value = ""; } } }} />
    </div>
  );
}
