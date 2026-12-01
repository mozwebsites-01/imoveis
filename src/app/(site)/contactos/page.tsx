import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { ContactForm } from "@/components/forms/PublicForms";
import { PropertyMap } from "@/components/property/Maps";
import { getSettings } from "@/lib/settings";
import { waLink, waMessages } from "@/lib/whatsapp";
export const metadata = { title: "Contactos", description: "Contacte a Imóveis na Matola, Maputo.", alternates: { canonical: "/contactos" } };
const MAP: Record<string, string> = { vender: "Quero vender", comprar: "Quero comprar", alugar: "Quero alugar", visita: "Quero agendar uma visita" };
export default async function Contactos({ searchParams }: { searchParams: Promise<{ assunto?: string }> }) {
  const s = await getSettings();
  const { assunto } = await searchParams;
  const wa = waLink(s.whatsapp, waMessages.search());
  const rows = [[MapPin, "Localização", s.address], [Phone, "Telefone", s.phone], [MessageCircle, "WhatsApp", s.whatsapp], [Mail, "E-mail", s.email], [Clock, "Horário", s.hours]] as const;
  return (
    <>
      <PageHero eyebrow="Contactos" title="A sua próxima oportunidade começa aqui." text="Fale connosco para comprar, alugar, vender ou apresentar um imóvel." />
      <section className="py-24"><div className="container-x grid gap-16 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <ul className="space-y-6">
            {rows.filter(([, , v]) => v).map(([I, l, v]) => (
              <li key={l} className="flex gap-4"><span className="grid size-11 shrink-0 place-items-center bg-blush/40 text-brand"><I className="size-5" /></span>
                <div><p className="text-xs uppercase tracking-wider text-muted">{l}</p><p className="mt-0.5 font-semibold">{v}</p></div></li>
            ))}
          </ul>
          {!s.phone && !s.email && <p className="mt-6 text-sm text-muted">Os contactos telefónicos e de e-mail serão publicados brevemente. Utilize o formulário para nos contactar.</p>}
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn mt-8 bg-[#1f9d55] text-white">Falar pelo WhatsApp</a>}
          <div className="mt-10"><PropertyMap lat={-25.962} lng={32.459} exact={false} /></div>
        </div>
        <div className="card p-8 md:p-10"><h2 className="text-2xl font-semibold">Envie-nos uma mensagem</h2><div className="mt-8"><ContactForm defaultSubject={assunto ? MAP[assunto] : undefined} /></div></div>
      </div></section>
    </>
  );
}
