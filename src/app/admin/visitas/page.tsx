import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission, can } from "@/lib/auth";
import { AdminPage, Table, Td, Badge, toneFor, ainput } from "@/components/admin/ui";
import { updateVisit } from "@/lib/admin-actions";
import { agentOptions } from "@/lib/admin-data";
import { VISIT_STATUS } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
export default async function Page({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const u = await requirePermission("visits.manage");
  const { estado } = await searchParams;
  const [visits, agents] = await Promise.all([db.visit.findMany({ where: { ...(estado ? { status: estado } : {}), ...(can(u, "properties.manage") ? {} : { OR: [{ agentId: u.agent?.id }, { agentId: null }] }) }, include: { property: { select: { id: true, reference: true, title: true } }, agent: { include: { user: true } } }, orderBy: { date: "asc" }, take: 200 }), agentOptions()]);
  return (
    <AdminPage title="Visitas" crumbs={[["Visitas"]]} actions={<Link href="/admin/agenda" className="btn-outline h-10">Ver agenda</Link>}>
      <form className="mb-5 flex gap-2"><select name="estado" defaultValue={estado} className={`${ainput} max-w-48`}><option value="">Todos os estados</option>{Object.entries(VISIT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select><button className="btn-dark h-10">Filtrar</button></form>
      <Table head={["Data (Maputo)", "Imóvel", "Cliente", "Estado", "Gestão"]} empty={!visits.length}>
        {visits.map((v) => (
          <tr key={v.id}>
            <Td className="whitespace-nowrap">{formatDateTime(v.date)}</Td>
            <Td><Link href={`/admin/imoveis/${v.property.id}`} className="hover:text-brand">{v.property.reference}</Link><p className="text-xs text-muted">{v.property.title}</p></Td>
            <Td>{v.name}<p className="text-xs text-muted">{v.phone} {v.email}</p>{v.notes && <p className="text-xs italic text-muted">“{v.notes}”</p>}</Td>
            <Td><Badge tone={toneFor(v.status)}>{VISIT_STATUS[v.status]}</Badge><p className="mt-1 text-xs text-muted">{v.agent?.user.name}</p></Td>
            <Td><form action={updateVisit.bind(null, v.id)} className="grid gap-1.5">
              <div className="flex gap-1.5"><select name="status" defaultValue={v.status} className={`${ainput} h-8 text-xs`}>{Object.entries(VISIT_STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                <select name="agentId" defaultValue={v.agentId ?? ""} className={`${ainput} h-8 text-xs`}><option value="">Consultor…</option>{agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
              <div className="flex gap-1.5"><input name="date" type="datetime-local" className={`${ainput} h-8 text-xs`} aria-label="Reagendar" title="Reagendar (hora de Maputo)" /><input name="internal" defaultValue={v.internal ?? ""} placeholder="Nota interna" className={`${ainput} h-8 text-xs`} /></div>
              <button className="justify-self-start text-xs font-semibold text-brand">Actualizar</button></form></Td>
          </tr>
        ))}
      </Table>
      <p className="mt-4 text-xs text-muted">A disponibilidade (dias e horários) é definida em Configurações. Uma visita só aparece ao cliente como confirmada após mudar o estado para “Confirmada”.</p>
    </AdminPage>
  );
}
