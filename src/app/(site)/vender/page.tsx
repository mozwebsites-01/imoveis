import Link from "next/link";
import { Megaphone, Building2, Check } from "lucide-react";
import { PageHero, SectionHead } from "@/components/site/PageHero";
import { Faq } from "@/components/site/Faq";
import { getSettings } from "@/lib/settings";
import { waLink, waMessages } from "@/lib/whatsapp";

export const metadata = { title: "Vender ou arrendar o seu imóvel", description: "Apresente o seu imóvel na Matola ou em Maputo. Apoio na venda e arrendamento, ou proposta de aquisição directa.", alternates: { canonical: "/vender" } };
export default async function Vender() {
  const s = await getSettings();
  const wa = waLink(s.whatsapp, waMessages.submit("Matola"));
  return (
    <>
      <PageHero eyebrow="Vender" title="Dê ao seu imóvel a visibilidade que merece." text="Apresente-nos a sua propriedade. Analisamos cada caso e propomos o caminho mais adequado." image="/images/fotos/entrega-chaves.jpg">
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/submeter-imovel" className="btn-primary h-12">Submeter imóvel</Link>{wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost-light h-12">Falar pelo WhatsApp</a>}</div>
      </PageHero>
      <section className="py-24"><div className="container-x">
        <SectionHead eyebrow="Dois caminhos" title="Escolha o processo adequado ao seu objectivo." center />
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {[[Megaphone, "Apoio para vender ou arrendar", "A nossa equipa divulga o imóvel, recebe os interessados, organiza visitas e acompanha a negociação. O imóvel continua a ser seu até à concretização do negócio.", ["Divulgação no portal", "Gestão de contactos e visitas", "Acompanhamento da negociação"], "SELL_SUPPORT"],
            [Building2, "Proposta de aquisição pela empresa", "Apresente o imóvel para que a empresa avalie a possibilidade de o adquirir directamente. Cada caso é analisado individualmente.", ["Análise do imóvel e da documentação", "Resposta após avaliação", "Sem garantia de aquisição"], "COMPANY_BUY"]].map(([I, t, d, pts, g]) => {
            const Icon = I as typeof Megaphone;
            return (
              <div key={t as string} className="card flex flex-col p-10">
                <Icon className="size-9 stroke-[1.25] text-brand" /><h3 className="mt-6 text-2xl font-semibold">{t as string}</h3><p className="mt-3 text-muted">{d as string}</p>
                <ul className="mt-6 space-y-2 text-sm">{(pts as string[]).map((x) => <li key={x} className="flex gap-2"><Check className="size-4 text-brand" />{x}</li>)}</ul>
                <Link href={`/submeter-imovel?objectivo=${g}`} className="btn-primary mt-8 self-start">Iniciar submissão</Link>
              </div>
            );
          })}
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted">A submissão de um imóvel não constitui garantia de compra, publicação ou aceitação pela empresa. As propriedades são analisadas antes de qualquer publicação.</p>
      </div></section>
      <section className="bg-paper py-24"><div className="container-x grid gap-14 lg:grid-cols-2">
        <SectionHead eyebrow="Perguntas frequentes" title="Antes de submeter." />
        <Faq items={[["O meu imóvel é publicado automaticamente?", "Não. Todas as submissões são analisadas pela equipa antes de qualquer publicação."], ["Que informação devo preparar?", "Localização, área, características, preço pretendido, fotografias e informação sobre a documentação."], ["Os meus documentos ficam públicos?", "Não. Fotografias e informação submetida ficam em armazenamento privado, acessível apenas à equipa autorizada."], ["Posso acompanhar o estado da submissão?", "Sim. A nossa equipa contacta-o pelo meio que preferir para o informar sobre cada etapa da análise."]]} />
      </div></section>
    </>
  );
}
