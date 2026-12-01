import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Table, Td, SearchForm, Badge, toneFor, APager, ainput } from "@/components/admin/ui";
import { LEAD_STAGES } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/utils";
const GOAL: Record<string, string> = { BUY: "Comprar", RENT: "Alugar", SELL: "Vender", OTHER: "Outro" };
/** Lista de clientes (contactos recebidos pelo site ou criados pela equipa). Os clientes não têm conta no site. */
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; objectivo?: string; p?: string }> }) {
  await requirePermission("crm.manage");
  const sp = await searchParams, page = Math.max(1, Number(sp.p) || 1), size = 30;
  const where: Prisma.LeadWhereInput = { ...(sp.objectivo ? { goal: sp.objectivo } : {}), ...(sp.q ? { OR: [{ name: { contains: sp.q } }, { email: { contains: sp.q } }, { phone: { contains: sp.q } }] } : {}) };
  const [leads, total] = await Promise.all([db.lead.findMany({ where, include: { agent: { include: { user: true } }, _count: { select: { activities: true } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * size, take: size }), db.lead.count({ where })]);
  return (
    <AdminPage title="Clientes" crumbs={[["Clientes"]]} actions={<Link href="/admin/crm" className="btn-outline h-10">Abrir pipeline (CRM)</Link>}>
      <SearchForm q={sp.q} placeholder="Nome, telefone ou e-mail">
        <select name="objectivo" defaultValue={sp.objectivo} className={`${ainput} max-w-40`}><option value="">Todos os objectivos</option>{Object.entries(GOAL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </SearchForm>
      <Table head={["Cliente", "Contactos", "Objectivo", "Orçamento", "Etapa", "Consultor", "Origem", "Desde"]} empty={!leads.length}>
        {leads.map((l) => <tr key={l.id}><Td><Link href={`/admin/crm/${l.id}`} className="font-semibold hover:text-brand">{l.name}</Link></Td><Td className="text-xs">{l.phone}<br />{l.email}</Td>
          <Td>{l.goal ? GOAL[l.goal] : "—"}</Td><Td className="whitespace-nowrap">{l.budget ? formatPrice(l.budget, "SALE") : "—"}</Td>
          <Td><Badge tone={toneFor(l.stage)}>{LEAD_STAGES.find((s) => s.key === l.stage)?.label}</Badge></Td><Td className="text-xs">{l.agent?.user.name ?? "—"}</Td>
          <Td className="text-xs">{l.source}</Td><Td className="text-xs text-muted">{formatDate(l.createdAt)}</Td></tr>)}
      </Table>
      <APager page={page} pages={Math.ceil(total / size)} params={{ q: sp.q, objectivo: sp.objectivo }} />
    </AdminPage>
  );
}
