import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Table, Td, Panel, ainput } from "@/components/admin/ui";
import { saveTransaction } from "@/lib/admin-actions";
import { formatDate, formatPrice } from "@/lib/utils";
export default async function Page() {
  await requirePermission("properties.manage");
  const [tx, props] = await Promise.all([db.transaction.findMany({ include: { property: { select: { id: true, reference: true, title: true } } }, orderBy: { date: "desc" } }), db.property.findMany({ where: { status: { notIn: ["SOLD", "ARCHIVED"] } }, select: { id: true, reference: true, title: true }, orderBy: { reference: "asc" } })]);
  return (
    <AdminPage title="Transacções registadas" crumbs={[["Transacções"]]}>
      <Panel title="Registar transacção concluída" className="mb-6"><form action={saveTransaction} className="grid gap-3 md:grid-cols-6">
        <select name="propertyId" required className={`${ainput} md:col-span-2`}>{props.map((p) => <option key={p.id} value={p.id}>{p.reference} — {p.title}</option>)}</select>
        <select name="kind" className={ainput}><option value="SALE">Venda</option><option value="RENT">Arrendamento</option></select>
        <input name="amount" type="number" min={0} required placeholder="Valor (MT)" className={ainput} /><input name="date" type="date" required className={ainput} /><button className="btn-dark h-10">Registar</button>
        <input name="notes" placeholder="Notas" className={`${ainput} md:col-span-6`} /></form>
        <p className="mt-2 text-xs text-muted">Registo interno para acompanhamento. Não processa pagamentos. O estado do imóvel passa a Vendido/Arrendado.</p></Panel>
      <Table head={["Data", "Imóvel", "Tipo", "Valor", "Notas"]} empty={!tx.length}>
        {tx.map((t) => <tr key={t.id}><Td>{formatDate(t.date)}</Td><Td><Link href={`/admin/imoveis/${t.property.id}`} className="hover:text-brand">{t.property.reference}</Link></Td><Td>{t.kind === "SALE" ? "Venda" : "Arrendamento"}</Td><Td className="font-semibold">{formatPrice(t.amount, "SALE")}</Td><Td className="text-xs">{t.notes}</Td></tr>)}
      </Table>
    </AdminPage>
  );
}
