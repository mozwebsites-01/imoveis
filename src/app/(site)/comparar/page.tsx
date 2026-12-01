import { CompareTable } from "@/components/property/ClientLists";
export const metadata = { title: "Comparar imóveis", robots: { index: false } };
export default function Page() {
  return <div className="pb-24 pt-28"><div className="container-x"><h1 className="text-3xl font-bold md:text-5xl">Comparar imóveis</h1><p className="mt-3 text-muted">Compare até quatro imóveis lado a lado.</p><div className="mt-10"><CompareTable /></div></div></div>;
}
