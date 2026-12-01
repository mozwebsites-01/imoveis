"use client";
import { useActionState, useMemo, useRef } from "react";
import { sendContact, sendInquiry, requestVisit, sendOffer, login } from "@/app/actions";
import { Field, Honeypot, Success, useToast } from "./Field";
import { CONTACT_SUBJECTS } from "@/lib/constants";
import { daysFromNow } from "@/lib/utils";

export function ContactForm({ defaultSubject }: { defaultSubject?: string }) {
  const [s, a, p] = useActionState(sendContact, null);
  const ref = useRef<HTMLFormElement>(null);
  useToast(s, () => ref.current?.reset());
  const e = s?.errors ?? {};
  return (
    <form ref={ref} action={a} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Honeypot />
      <Field label="Nome *" name="name" error={e.name}><input id="name" name="name" className="input" required autoComplete="name" /></Field>
      <Field label="Assunto *" name="subject" error={e.subject}><select id="subject" name="subject" className="input" defaultValue={defaultSubject}>{CONTACT_SUBJECTS.map((x) => <option key={x}>{x}</option>)}</select></Field>
      <Field label="Telefone" name="phone" error={e.phone}><input id="phone" name="phone" className="input" placeholder="+258 8X XXX XXXX" autoComplete="tel" /></Field>
      <Field label="E-mail" name="email" error={e.email}><input id="email" name="email" type="email" className="input" autoComplete="email" /></Field>
      <Field label="Mensagem *" name="message" error={e.message} className="sm:col-span-2"><textarea id="message" name="message" rows={5} className="textarea" required /></Field>
      <p className="text-xs text-muted sm:col-span-2">Os seus dados são utilizados apenas para responder ao seu pedido.</p>
      <button disabled={p} className="btn-primary sm:col-span-2 sm:justify-self-start">{p ? "A enviar…" : "Enviar mensagem"}</button>
    </form>
  );
}

export function InquiryForm({ propertyId, kind = "INFO", defaultMessage = "" }: { propertyId?: string; kind?: "INFO" | "SEARCH_REQUEST"; defaultMessage?: string }) {
  const [s, a, p] = useActionState(sendInquiry, null);
  useToast(s);
  if (s?.ok) return <Success text={s.message} />;
  const e = s?.errors ?? {};
  return (
    <form action={a} className="grid gap-3">
      <Honeypot />
      {propertyId && <input type="hidden" name="propertyId" value={propertyId} />}
      <input type="hidden" name="kind" value={kind} />
      <Field label="Nome *" name="name" error={e.name}><input id="name" name="name" className="input" required /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Telefone *" name="phone" error={e.phone}><input id="phone" name="phone" className="input" required placeholder="+258" /></Field>
        <Field label="E-mail" name="email" error={e.email}><input id="email" name="email" type="email" className="input" /></Field>
      </div>
      <Field label={kind === "SEARCH_REQUEST" ? "O que procura? (tipo, zona, orçamento, quartos) *" : "Mensagem *"} name="message" error={e.message}>
        <textarea id="message" name="message" rows={4} className="textarea" required defaultValue={defaultMessage} /></Field>
      <button disabled={p} className="btn-primary">{p ? "A enviar…" : kind === "SEARCH_REQUEST" ? "Enviar pedido de procura" : "Solicitar informações"}</button>
    </form>
  );
}

export function VisitForm({ propertyId, hours, days }: { propertyId: string; hours: string[]; days: number[] }) {
  const [s, a, p] = useActionState(requestVisit, null);
  useToast(s);
  // próximos 21 dias úteis segundo a disponibilidade, em Africa/Maputo
  const dates = useMemo(() => {
    const out: { v: string; l: string }[] = [];
    const fmt = new Intl.DateTimeFormat("pt-PT", { timeZone: "Africa/Maputo", weekday: "short", day: "2-digit", month: "short" });
    const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Maputo" });
    for (let i = 1; out.length < 21 && i < 60; i++) {
      const d = daysFromNow(i);
      const v = iso.format(d), dow = new Date(`${v}T12:00:00+02:00`).getUTCDay();
      if (days.includes(dow)) out.push({ v, l: fmt.format(d) });
    }
    return out;
  }, [days]);
  if (s?.ok) return <Success text={s.message} />;
  const e = s?.errors ?? {};
  return (
    <form action={a} className="grid gap-3">
      <Honeypot /><input type="hidden" name="propertyId" value={propertyId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Data pretendida *" name="date" error={e.date}><select id="date" name="date" className="input" required>{dates.map((d) => <option key={d.v} value={d.v}>{d.l}</option>)}</select></Field>
        <Field label="Horário *" name="time" error={e.time}><select id="time" name="time" className="input" required>{hours.map((h) => <option key={h}>{h}</option>)}</select></Field>
      </div>
      <Field label="Nome *" name="name" error={e.name}><input id="name" name="name" className="input" required /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Telefone *" name="phone" error={e.phone}><input id="phone" name="phone" className="input" required /></Field>
        <Field label="E-mail" name="email" error={e.email}><input id="email" name="email" type="email" className="input" /></Field>
      </div>
      <Field label="Observações" name="notes"><textarea id="notes" name="notes" rows={3} className="textarea" /></Field>
      <p className="text-xs text-muted">Horário de Maputo (CAT). O pedido fica pendente até confirmação pela equipa.</p>
      <button disabled={p} className="btn-primary">{p ? "A enviar…" : "Pedir visita"}</button>
    </form>
  );
}

export function OfferForm({ propertyId }: { propertyId: string }) {
  const [s, a, p] = useActionState(sendOffer, null);
  useToast(s);
  if (s?.ok) return <Success text={s.message} />;
  const e = s?.errors ?? {};
  return (
    <form action={a} className="grid gap-3">
      <Honeypot /><input type="hidden" name="propertyId" value={propertyId} />
      <Field label="Valor proposto (MT) *" name="amount" error={e.amount}><input id="amount" name="amount" inputMode="numeric" className="input" required /></Field>
      <Field label="Nome *" name="name" error={e.name}><input id="name" name="name" className="input" required /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Telefone *" name="phone" error={e.phone}><input id="phone" name="phone" className="input" required /></Field>
        <Field label="E-mail" name="email" error={e.email}><input id="email" name="email" type="email" className="input" /></Field>
      </div>
      <Field label="Mensagem" name="message"><textarea id="message" name="message" rows={3} className="textarea" /></Field>
      <button disabled={p} className="btn-dark">{p ? "A enviar…" : "Enviar proposta"}</button>
    </form>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [s, a, p] = useActionState(login, null);
  useToast(s);
  return (
    <form action={a} className="grid gap-4">
      <input type="hidden" name="next" value={next || ""} />
      <Field label="E-mail" name="email"><input id="email" name="email" type="email" className="input" required autoComplete="email" /></Field>
      <Field label="Palavra-passe" name="password"><input id="password" name="password" type="password" className="input" required autoComplete="current-password" /></Field>
      <button disabled={p} className="btn-primary">{p ? "A entrar…" : "Entrar"}</button>
    </form>
  );
}
