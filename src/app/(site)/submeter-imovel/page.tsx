import { SubmissionWizard } from "@/components/forms/SubmissionWizard";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { db } from "@/lib/db";
export const metadata = { title: "Submeter imóvel", alternates: { canonical: "/submeter-imovel" } };
export default async function Page({ searchParams }: { searchParams: Promise<{ objectivo?: string }> }) {
  const cats = await db.propertyCategory.findMany({ orderBy: { order: "asc" } });
  const { objectivo } = await searchParams;
  return (
    <div className="bg-paper pb-24 pt-28"><div className="container-x max-w-4xl">
      <Breadcrumbs items={[["Início", "/"], ["Vender", "/vender"], ["Submeter imóvel"]]} />
      <h1 className="mt-4 text-3xl font-bold md:text-5xl">Submeter imóvel</h1>
      <p className="mt-3 text-muted">O seu progresso é guardado neste dispositivo enquanto preenche o formulário.</p>
      <div className="mt-10"><SubmissionWizard types={cats.map((c) => c.name)} defaultGoal={objectivo} /></div>
    </div></div>
  );
}
