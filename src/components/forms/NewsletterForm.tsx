"use client";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { subscribeNewsletter } from "@/app/actions";
export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeNewsletter, null);
  useEffect(() => { if (state?.message) (state.ok ? toast.success : toast.error)(state.message); }, [state]);
  return (
    <form action={action} className="mt-4">
      <div className="flex">
        <label htmlFor="nl" className="sr-only">E-mail</label>
        <input id="nl" name="email" type="email" required placeholder="O seu e-mail" className="h-11 min-w-0 flex-1 border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-white/40 focus:border-white/50 focus:outline-none" />
        <button disabled={pending} className="btn h-11 rounded-none bg-brand px-4 text-white hover:bg-brand-dark">Subscrever</button>
      </div>
      <label className="mt-2 flex items-start gap-2 text-[11px] text-white/50">
        <input type="checkbox" name="consent" required className="mt-0.5 accent-[#C94B49]" /> Aceito receber comunicações e posso cancelar a qualquer momento.
      </label>
    </form>
  );
}
