import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePermission, can, requireUser } from "@/lib/auth";
import { AdminPage, Table, Td, Badge, toneFor, SearchForm, APager, ainput } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { propertyAction } from "@/lib/admin-actions";
import { PROPERTY_STATUS } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

type SP = { q?: string; status?: string; tipo?: string; p?: string };
export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireUser();
  if (!can(u, "properties.manage") && !can(u, "properties.assigned")) await requirePermission("properties.manage");
  const sp = await searchParams, page = Math.max(1, Number(sp.p) || 1), size = 20;
  const where: Prisma.PropertyWhereInput = {
    ...(can(u, "properties.manage") ? {} : { agentId: u.agent?.id ?? "-" }),
    ...(sp.status ? { status: sp.status } : {}), ...(sp.tipo ? { transaction: sp.tipo } : {}),
    ...(sp.q ? { OR: [{ title: { contains: sp.q } }, { reference: { contains: sp.q.toUpperCase() } }] } : {}),
  };
  const [items, total] = await Promise.all([db.property.findMany({ where, include: { category: true, location: true, _count: { select: { visits: true, inquiries: true } } }, orderBy: { updatedAt: "desc" }, skip: (page - 1) * size, take: size }), db.property.count({ where })]);
  return (
    <AdminPage title="Imóveis" crumbs={[["Imóveis"]]} actions={<Link href="/admin/imoveis/novo" className="btn-primary h-10">Novo imóvel</Link>}>
      <SearchForm q={sp.q} placeholder="Título ou referência">
        <select name="status" defaultValue={sp.status} className={`${ainput} max-w-44`}><option value="">Todos os estados</option>{Object.entries(PROPERTY_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="tipo" defaultValue={sp.tipo} className={`${ainput} max-w-36`}><option value="">Venda e aluguer</option><option value="SALE">Venda</option><option value="RENT">Aluguer</option></select>
      </SearchForm>
      <Table head={["Ref.", "Imóvel", "Preço", "Estado", "Pedidos/visitas", "Acções"]} empty={!items.length}>
        {items.map((p) => (
          <tr key={p.id}>
            <Td className="font-mono text-xs">{p.reference}</Td>
            <Td><Link href={`/admin/imoveis/${p.id}`} className="font-semibold hover:text-brand">{p.title}</Link><p className="text-xs text-muted">{p.category.name} · {p.location.name}{p.isDemo ? " · demonstrativo" : ""}</p></Td>
            <Td className="whitespace-nowrap">{formatPrice(p.price, p.transaction, p.priceOnRequest)}</Td>
            <Td><div className="flex flex-wrap gap-1"><Badge tone={toneFor(p.status)}>{PROPERTY_STATUS[p.status]}</Badge>{p.published ? <Badge tone="ok">Publicado</Badge> : <Badge>Não publicado</Badge>}{p.featured && <Badge tone="bad">Destaque</Badge>}</div></Td>
            <Td className="text-xs text-muted">{p._count.inquiries} / {p._count.visits}</Td>
            <Td><div className="flex flex-wrap gap-3 text-xs">
              <Link href={`/admin/imoveis/${p.id}`} className="text-brand">Editar</Link>
              <ActionButton action={propertyAction.bind(null, p.id, p.published ? "unpublish" : "publish")} success="Actualizado">{p.published ? "Despublicar" : "Publicar"}</ActionButton>
              <ActionButton action={propertyAction.bind(null, p.id, p.featured ? "unfeature" : "feature")} success="Actualizado">{p.featured ? "Tirar destaque" : "Destacar"}</ActionButton>
              {p.published && <Link href={`/imoveis/${p.slug}`} target="_blank" className="text-muted">Ver</Link>}
            </div></Td>
          </tr>
        ))}
      </Table>
      <APager page={page} pages={Math.ceil(total / size)} params={{ q: sp.q, status: sp.status, tipo: sp.tipo }} />
    </AdminPage>
  );
}
