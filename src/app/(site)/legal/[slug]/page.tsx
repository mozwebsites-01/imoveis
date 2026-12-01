import { notFound } from "next/navigation";
import { getSettings, type Settings } from "@/lib/settings";
import { Markdown } from "@/components/site/Markdown";
const PAGES: Record<string, [string, keyof Settings, string]> = {
  privacidade: ["Política de privacidade", "privacyPolicy", "## Dados recolhidos\nRecolhemos os dados que nos fornece nos formulários (nome, telefone, e-mail, mensagem) para responder aos seus pedidos.\n\n## Finalidade\nOs dados são utilizados para contacto comercial, agendamento de visitas e acompanhamento de pedidos. Comunicações de marketing apenas com o seu consentimento.\n\n## Conservação e direitos\n[A completar após revisão jurídica: prazos de conservação, direitos do titular e contacto do responsável.]"],
  termos: ["Termos e condições", "terms", "## Utilização da plataforma\nA plataforma destina-se à apresentação de imóveis, contacto e acompanhamento comercial. Não são efectuados pagamentos através da plataforma.\n\n## Informação dos anúncios\nA informação dos anúncios é indicativa e sujeita a confirmação.\n\n[A completar após revisão jurídica.]"],
  cookies: ["Política de cookies", "cookiePolicy", "## Cookies utilizados\nUtilizamos apenas um cookie técnico de sessão (exclusivo da área de administração) e armazenamento local do navegador para favoritos e comparador. Não utilizamos cookies de publicidade.\n\n[A rever juridicamente.]"],
  publicacao: ["Condições de publicação de imóveis", "publishingTerms", "## Submissões\nAs propriedades submetidas são analisadas antes de qualquer publicação. A submissão não constitui garantia de compra, publicação ou aceitação.\n\n## Avisos sobre informações imobiliárias\nAs áreas, características e preços apresentados são fornecidos pelos proprietários ou estimados e devem ser confirmados.\n\n[A completar após revisão jurídica.]"],
};
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { const p = PAGES[(await params).slug]; return p ? { title: p[0] } : {}; }
export default async function Legal({ params }: P) {
  const p = PAGES[(await params).slug];
  if (!p) notFound();
  const s = await getSettings();
  return (
    <div className="pb-24 pt-32"><div className="container-x max-w-3xl">
      <h1 className="text-4xl font-bold">{p[0]}</h1>
      <p className="mt-4 border-l-2 border-warn bg-warn/10 px-4 py-3 text-sm">Modelo pendente de revisão jurídica. Conteúdo editável no painel de administração.</p>
      <div className="prose-imo mt-10"><Markdown text={s[p[1]] || p[2]} /></div>
    </div></div>
  );
}
