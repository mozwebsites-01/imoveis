import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Table, Td, Badge, toneFor } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { setOfferStatus } from "@/lib/admin-actions";
import { formatDateTime, formatPrice } from "@/lib/utils";
const ST: Record<string, string> = { RECEIVED: "Recebida", ANALYSIS: "Em análise", ACCEPTED: "Aceite", REJECTED: "Recusada" };
export default async function Page() {
  await requirePermission("crm.manage");
  const offers = await db.propertyOffer.findMany({ include: { property: { select: { id: true, reference: true, title: true, price: true, transaction: true, priceOnRequest: true } } }, orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <AdminPage title="Propostas de compra" crumbs={[["Propostas"]]} actions={<Link href="/admin/submissoes" className="btn-outline h-10">Submissões de imóveis</Link>}>
      <Table head={["Data", "Imóvel", "Proponente", "Valor proposto", "Estado", ""]} empty={!offers.length}>
        {offers.map((o) => (
          <tr key={o.id}>
            <Td className="text-xs">{formatDateTime(o.createdAt)}</Td>
            <Td><Link href={`/admin/imoveis/${o.property.id}`} className="hover:text-brand">{o.property.reference}</Link><p className="text-xs text-muted">Anunciado: {formatPrice(o.property.price, o.property.transaction, o.property.priceOnRequest)}</p></Td>
            <Td>{o.name}<p className="text-xs text-muted">{o.phone} {o.email}</p>{o.message && <p className="text-xs italic text-muted">{o.message}</p>}</Td>
            <Td className="font-semibold">{formatPrice(o.amount, "SALE")}</Td><Td><Badge tone={toneFor(o.status)}>{ST[o.status]}</Badge></Td>
            <Td><div className="flex gap-2 text-xs">{Object.entries(ST).filter(([k]) => k !== o.status).map(([k, l]) => <ActionButton key={k} action={setOfferStatus.bind(null, o.id, k)} className="text-brand">{l}</ActionButton>)}</div></Td>
          </tr>
        ))}
      </Table>
    </AdminPage>
  );
}
