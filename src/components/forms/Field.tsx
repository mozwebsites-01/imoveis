"use client";
import { useEffect } from "react";
import { toast } from "sonner";
import type { FormState } from "@/app/actions";
export function Field({ label, name, error, children, className }: { label: string; name: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">{label}</label>
      {children}
      {error && <p id={`${name}-err`} role="alert" className="mt-1 text-xs text-brand">{error}</p>}
    </div>
  );
}
export function useToast(state: FormState, onOk?: () => void) {
  useEffect(() => {
    if (!state?.message) return;
    if (state.ok) { toast.success(state.message); onOk?.(); } else toast.error(state.message);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
}
/** Campo invisível anti-spam. */
export const Honeypot = () => <input type="text" name="$website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />;
export function Success({ text }: { text: string }) {
  return <div role="status" className="border border-ok/30 bg-ok/5 p-5 text-sm text-ok">{text}</div>;
}
