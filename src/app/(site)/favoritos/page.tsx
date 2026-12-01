import { FavoritesList } from "@/components/property/ClientLists";
export const metadata = { title: "Favoritos", robots: { index: false } };
export default function Page() {
  return <div className="pb-24 pt-28"><div className="container-x"><h1 className="text-3xl font-bold md:text-5xl">Os meus favoritos</h1><p className="mt-3 text-muted">Guardados neste dispositivo e navegador. Não é necessário criar conta.</p><div className="mt-10"><FavoritesList /></div></div></div>;
}
