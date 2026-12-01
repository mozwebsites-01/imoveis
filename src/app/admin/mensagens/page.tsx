import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Table, Td, Badge } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { markMessage } from "@/lib/admin-actions";
import { formatDateTime } from "@/lib/utils";
export default async function Page() {
  await requirePermission("crm.manage");
  const [msgs, inq, subs] = await Promise.all([db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 }), db.propertyInquiry.findMany({ include: { property: { select: { reference: true } } }, orderBy: { createdAt: "desc" }, take: 100 }), db.newsletterSubscriber.count()]);
  return (
    <AdminPage title="Mensagens e pedidos" crumbs={[["Mensagens"]]}>
      <h2 className="mb-3 font-semibold">Formulário de contacto</h2>
      <Table head={["Data", "Nome", "Assunto", "Mensagem", ""]} empty={!msgs.length}>
        {msgs.map((m) => <tr key={m.id}><Td className="text-xs">{formatDateTime(m.createdAt)}</Td><Td>{m.name}<p className="text-xs text-muted">{m.phone} {m.email}</p></Td><Td>{m.subject}</Td><Td className="max-w-md text-xs">{m.message}</Td>
          <Td>{m.handled ? <Badge tone="ok">Tratada</Badge> : <ActionButton action={markMessage.bind(null, m.id)} className="text-xs text-brand">Marcar tratada</ActionButton>}</Td></tr>)}
      </Table>
      <h2 className="mb-3 mt-10 font-semibold">Pedidos de informação e de procura</h2>
      <Table head={["Data", "Nome", "Tipo", "Imóvel", "Mensagem"]} empty={!inq.length}>
        {inq.map((m) => <tr key={m.id}><Td className="text-xs">{formatDateTime(m.createdAt)}</Td><Td>{m.name}<p className="text-xs text-muted">{m.phone} {m.email}</p></Td><Td>{m.kind === "SEARCH_REQUEST" ? "Procura" : "Informação"}</Td><Td>{m.property?.reference ?? "—"}</Td><Td className="max-w-md text-xs">{m.message}</Td></tr>)}
      </Table>
      <p className="mt-6 text-sm text-muted">Subscritores da newsletter: {subs}</p>
    </AdminPage>
  );
}
