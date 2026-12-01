import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Table, Td, APager } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";
export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  await requirePermission("settings.manage");
  const page = Math.max(1, Number((await searchParams).p) || 1);
  const [logs, total] = await Promise.all([db.auditLog.findMany({ include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * 50, take: 50 }), db.auditLog.count()]);
  return (
    <AdminPage title="Registo de actividades administrativas" crumbs={[["Auditoria"]]}>
      <Table head={["Data", "Utilizador", "Acção", "Entidade", "Detalhes"]} empty={!logs.length}>
        {logs.map((l) => <tr key={l.id}><Td className="whitespace-nowrap text-xs">{formatDateTime(l.createdAt)}</Td><Td>{l.user?.name ?? "—"}</Td><Td>{l.action}</Td><Td className="text-xs">{l.entity} {l.entityId?.slice(0, 8)}</Td><Td className="max-w-md truncate font-mono text-[11px] text-muted">{l.details}</Td></tr>)}
      </Table>
      <APager page={page} pages={Math.ceil(total / 50)} params={{}} />
    </AdminPage>
  );
}
