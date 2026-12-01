"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { submitProperty } from "@/app/actions";
import { Field, Honeypot, Success, useToast } from "./Field";
import { PROVINCES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const STEPS = ["Objectivo", "Contactos", "Imóvel", "Detalhes", "Fotografias"];
const KEY = "imoveis:submissao";
export function SubmissionWizard({ types, defaultGoal }: { types: string[]; defaultGoal?: string }) {
  const [step, setStep] = useState(0);
  const [s, a, p] = useActionState(submitProperty, null);
  const ref = useRef<HTMLFormElement>(null);
  useToast(s, () => localStorage.removeItem(KEY));
  // restaura progresso guardado (sem ficheiros)
  useEffect(() => {
    const raw = localStorage.getItem(KEY); if (!raw || !ref.current) return;
    try { const d = JSON.parse(raw) as Record<string, string>;
      for (const [k, v] of Object.entries(d)) { const el = ref.current.elements.namedItem(k) as HTMLInputElement | RadioNodeList | null;
        if (el instanceof RadioNodeList) el.value = v; else if (el && "value" in el && el.type !== "file") el.value = v; } } catch {}
  }, []);
  function persist() {
    if (!ref.current) return;
    const o: Record<string, string> = {};
    new FormData(ref.current).forEach((v, k) => { if (typeof v === "string" && !k.startsWith("$")) o[k] = v; });
    localStorage.setItem(KEY, JSON.stringify(o));
  }
  function next() {
    const fs = ref.current?.querySelector<HTMLFieldSetElement>(`fieldset[data-step="${step}"]`);
    const bad = fs && [...fs.querySelectorAll<HTMLInputElement>("input,select,textarea")].find((i) => !i.checkValidity());
    if (bad) { bad.reportValidity(); return; }
    persist(); setStep((x) => Math.min(x + 1, STEPS.length - 1)); window.scrollTo({ top: (ref.current?.offsetTop ?? 0) - 120, behavior: "smooth" });
  }
  if (s?.ok) return <Success text={s.message} />;
  const e = s?.errors ?? {};
  return (
    <form ref={ref} action={a} onChange={persist} className="card p-6 md:p-10" encType="multipart/form-data">
      <Honeypot />
      <ol className="mb-10 grid grid-cols-5 gap-2" aria-label="Etapas">
        {STEPS.map((l, i) => (
          <li key={l} className="text-center">
            <span className={cn("mx-auto grid size-8 place-items-center rounded-full border text-xs font-semibold", i < step ? "border-ok bg-ok text-white" : i === step ? "border-brand bg-brand text-white" : "border-line text-muted")}>{i < step ? <Check className="size-4" /> : i + 1}</span>
            <span className={cn("mt-2 hidden text-xs sm:block", i === step ? "text-ink" : "text-muted")}>{l}</span>
          </li>
        ))}
      </ol>
      <fieldset data-step={0} hidden={step !== 0} className="grid gap-3">
        <legend className="mb-4 text-xl font-semibold">Qual é o objectivo da submissão?</legend>
        {[["SELL_SUPPORT", "Quero apoio para vender o meu imóvel", "A nossa equipa ajuda a apresentar e comercializar o imóvel junto de potenciais compradores."],
          ["RENT_SUPPORT", "Quero apoio para arrendar o meu imóvel", "Divulgamos o imóvel e acompanhamos o processo com potenciais inquilinos."],
          ["COMPANY_BUY", "Quero propor que a empresa adquira o meu imóvel", "A empresa avalia a possibilidade de compra directa. A submissão não garante aquisição."]].map(([v, t, d]) => (
          <label key={v} className="flex cursor-pointer gap-3 border border-line p-4 has-[:checked]:border-brand has-[:checked]:bg-blush/15">
            <input type="radio" name="goal" value={v} required defaultChecked={defaultGoal === v} className="mt-1 accent-[#C94B49]" />
            <span><span className="block font-semibold">{t}</span><span className="text-sm text-muted">{d}</span></span>
          </label>
        ))}
      </fieldset>
      <fieldset data-step={1} hidden={step !== 1} className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-4 text-xl font-semibold">Os seus contactos</legend>
        <Field label="Nome do proprietário *" name="ownerName" error={e.ownerName} className="sm:col-span-2"><input id="ownerName" name="ownerName" className="input" required /></Field>
        <Field label="Telefone *" name="phone" error={e.phone}><input id="phone" name="phone" className="input" required placeholder="+258" /></Field>
        <Field label="E-mail" name="email" error={e.email}><input id="email" name="email" type="email" className="input" /></Field>
        <Field label="Preferência de contacto" name="contactPref"><select id="contactPref" name="contactPref" className="input"><option>Telefone</option><option>WhatsApp</option><option>E-mail</option></select></Field>
      </fieldset>
      <fieldset data-step={2} hidden={step !== 2} className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-4 text-xl font-semibold">Sobre o imóvel</legend>
        <Field label="Tipo de imóvel *" name="type"><select id="type" name="type" className="input" required>{types.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Província *" name="province"><select id="province" name="province" className="input" required defaultValue="Maputo Província">{PROVINCES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Cidade *" name="city" error={e.city}><input id="city" name="city" className="input" required defaultValue="Matola" /></Field>
        <Field label="Bairro" name="neighborhood"><input id="neighborhood" name="neighborhood" className="input" /></Field>
        <Field label="Localização / referência" name="locationText" className="sm:col-span-2"><input id="locationText" name="locationText" className="input" placeholder="Rua, ponto de referência…" /></Field>
      </fieldset>
      <fieldset data-step={3} hidden={step !== 3} className="grid gap-4 sm:grid-cols-4">
        <legend className="mb-4 text-xl font-semibold">Detalhes</legend>
        <Field label="Área (m²)" name="area"><input id="area" name="area" inputMode="numeric" className="input" /></Field>
        <Field label="Quartos" name="bedrooms"><input id="bedrooms" name="bedrooms" inputMode="numeric" className="input" /></Field>
        <Field label="Casas de banho" name="bathrooms"><input id="bathrooms" name="bathrooms" inputMode="numeric" className="input" /></Field>
        <Field label="Preço pretendido (MT)" name="askingPrice"><input id="askingPrice" name="askingPrice" inputMode="numeric" className="input" /></Field>
        <Field label="Descrição *" name="description" error={e.description} className="sm:col-span-4"><textarea id="description" name="description" rows={5} minLength={10} className="textarea" required /></Field>
        <Field label="Informações sobre documentação" name="documentation" className="sm:col-span-4"><textarea id="documentation" name="documentation" rows={2} className="textarea" placeholder="Ex.: situação documental do imóvel. Não envie documentos de identificação por aqui." /></Field>
      </fieldset>
      <fieldset data-step={4} hidden={step !== 4} className="grid gap-4">
        <legend className="mb-4 text-xl font-semibold">Fotografias</legend>
        <Field label="Fotografias (até 10, JPG/PNG/WebP, máx. 5 MB cada)" name="photos"><input id="photos" name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-4 file:border-0 file:bg-ink file:px-4 file:py-2.5 file:text-white" /></Field>
        <p className="border-l-2 border-brand bg-paper p-4 text-sm text-ink/80">As fotografias ficam em armazenamento privado. O imóvel não é publicado automaticamente: será analisado pela nossa equipa. A submissão não constitui garantia de compra, venda ou aceitação pela empresa.</p>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" required className="mt-1 accent-[#C94B49]" />Confirmo que as informações são verdadeiras e autorizo o contacto da equipa.</label>
      </fieldset>
      <div className="mt-10 flex justify-between gap-3 border-t border-line pt-6">
        <button type="button" onClick={() => setStep((x) => Math.max(0, x - 1))} className={cn("btn-outline", step === 0 && "invisible")}>Anterior</button>
        {step < STEPS.length - 1 ? <button type="button" onClick={next} className="btn-primary">Continuar</button>
          : <button disabled={p} className="btn-primary">{p ? "A enviar…" : "Submeter imóvel"}</button>}
      </div>
      {s && !s.ok && <p role="alert" className="mt-4 text-sm text-brand">{s.message}</p>}
    </form>
  );
}
