import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Panel, Table, Td, SearchForm, ainput } from "@/components/admin/ui";
import { saveOwner } from "@/lib/admin-actions";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePermission("owners.manage");
  const { q } = await searchParams;
  const owners = await db.propertyOwner.findMany({ where: q ? { OR: [{ name: { contains: q } }, { phone: { contains: q } }, { email: { contains: q } }] } : {}, include: { _count: { select: { properties: true, submissions: true } } }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <AdminPage title="Proprietários" crumbs={[["Proprietários"]]}>
      <SearchForm q={q} placeholder="Nome, telefone ou e-mail" />
      <Table head={["Nome", "Contactos", "Imóveis", "Submissões"]} empty={!owners.length}>
        {owners.map((o) => <tr key={o.id}><Td><Link href={`/admin/proprietarios/${o.id}`} className="font-semibold hover:text-brand">{o.name}</Link></Td><Td className="text-xs">{o.phone}<br />{o.email}</Td><Td>{o._count.properties}</Td><Td>{o._count.submissions}</Td></tr>)}
      </Table>
      <Panel title="Novo proprietário" className="mt-6"><form action={saveOwner} className="grid gap-3 md:grid-cols-4"><input name="name" placeholder="Nome *" required className={ainput} /><input name="phone" placeholder="Telefone" className={ainput} /><input name="email" placeholder="E-mail" className={ainput} /><button className="btn-dark h-10">Criar</button></form></Panel>
    </AdminPage>
  );
}
