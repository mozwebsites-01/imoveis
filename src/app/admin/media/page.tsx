import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Panel, ainput } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { uploadMedia, deleteMedia } from "@/lib/admin-actions";
export default async function Page() {
  await requirePermission("media.manage");
  const media = await db.media.findMany({ where: { private: false }, orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <AdminPage title="Biblioteca de media" crumbs={[["Media"]]}>
      <Panel title="Carregar imagens" className="mb-6"><form action={uploadMedia} className="flex flex-wrap items-center gap-3" encType="multipart/form-data">
        <input type="file" name="files" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="text-sm" /><input name="alt" placeholder="Texto alternativo" className={`${ainput} max-w-xs`} /><button className="btn-dark h-10">Carregar</button></form>
        <p className="mt-2 text-xs text-muted">Até 8 MB por imagem. Copie o URL para usar em imóveis, categorias, localizações ou artigos. Utilize apenas imagens com licença adequada.</p></Panel>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">{media.map((m) => (
        <li key={m.id} className="border border-line bg-white dark:border-white/10 dark:bg-[#1b1b1b]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.url} alt={m.alt ?? ""} className="aspect-square w-full object-cover" />
          <div className="flex items-center justify-between gap-2 p-2"><code className="truncate text-[10px]">{m.url}</code><ActionButton action={deleteMedia.bind(null, m.id)} confirm="Eliminar ficheiro?" className="text-xs text-brand">×</ActionButton></div>
        </li>))}{!media.length && <li className="text-sm text-muted">Sem ficheiros carregados.</li>}</ul>
    </AdminPage>
  );
}
