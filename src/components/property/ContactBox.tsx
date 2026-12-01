"use client";
import { useState } from "react";
import { Phone, Share2, MessageCircle, CalendarDays, Mail, HandCoins } from "lucide-react";
import { toast } from "sonner";
import { InquiryForm, VisitForm, OfferForm } from "../forms/PublicForms";
import { FavoriteButton, CompareButton } from "./FavoriteButton";
import { waLink, waMessages } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

type P = { id: string; title: string; reference: string; slug: string; price: string; transaction: string };
export function ContactBox({ p, whatsapp, phone, hours, days }: { p: P; whatsapp: string; phone: string; hours: string[]; days: number[] }) {
  const [tab, setTab] = useState<"info" | "visit" | "offer">("info");
  const waInfo = waLink(whatsapp, waMessages.info(p.title, p.reference, p.price));
  const waVisit = waLink(whatsapp, waMessages.visit(p.title, p.reference));
  async function share() {
    const url = window.location.href;
    if (navigator.share) { try { await navigator.share({ title: p.title, url }); } catch {} }
    else { await navigator.clipboard.writeText(url); toast.success("Ligação copiada"); }
  }
  const tabs = [["info", "Informações", Mail], ["visit", "Agendar visita", CalendarDays], ...(p.transaction === "SALE" ? [["offer", "Proposta", HandCoins]] : [])] as [typeof tab, string, typeof Mail][];
  return (
    <>
      <aside id="contacto" className="lg:sticky lg:top-24 lg:self-start">
        <div className="card">
          <div className="flex border-b border-line">
            {tabs.map(([k, l, I]) => (
              <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={cn("relative flex flex-1 items-center justify-center gap-1.5 py-4 text-[13px] font-semibold", tab === k ? "text-ink" : "text-muted")}>
                <I className="size-4" />{l}{tab === k && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-brand" />}
              </button>
            ))}
          </div>
          <div className="p-6">
            {tab === "info" && <InquiryForm propertyId={p.id} defaultMessage={`Gostaria de obter mais informações sobre o imóvel ${p.reference}.`} />}
            {tab === "visit" && <VisitForm propertyId={p.id} hours={hours} days={days} />}
            {tab === "offer" && <OfferForm propertyId={p.id} />}
          </div>
          <div className="grid gap-2 border-t border-line p-6">
            {waInfo && <a href={tab === "visit" ? waVisit! : waInfo} target="_blank" rel="noopener noreferrer" className="btn bg-[#1f9d55] text-white hover:bg-[#178246]"><MessageCircle className="size-4" />Contactar pelo WhatsApp</a>}
            {phone && <a href={`tel:${phone.replace(/\s/g, "")}`} className="btn-outline"><Phone className="size-4" />Telefonar</a>}
            <div className="mt-2 flex justify-between text-sm">
              <FavoriteButton id={p.id} label className="hover:text-brand" />
              <CompareButton id={p.id} label className="hover:text-brand" />
              <button onClick={share} className="inline-flex items-center gap-2 hover:text-brand"><Share2 className="size-[18px]" />Partilhar</button>
            </div>
          </div>
        </div>
      </aside>
      {/* Barra fixa mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-white p-3 lg:hidden">
        <a href="#contacto" onClick={() => setTab("visit")} className="btn-primary h-11">Agendar visita</a>
        {waInfo ? <a href={waInfo} target="_blank" rel="noopener noreferrer" className="btn h-11 bg-[#1f9d55] text-white">WhatsApp</a>
          : <a href="#contacto" onClick={() => setTab("info")} className="btn-outline h-11">Pedir informações</a>}
      </div>
    </>
  );
}
