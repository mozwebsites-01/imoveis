import { db } from "@/lib/db";
import { requirePermission, can } from "@/lib/auth";
import { AdminPage, Panel, Stat } from "@/components/admin/ui";
import { HBar, Monthly } from "@/components/admin/Charts";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";
function lastMonths(n: number) {
  const out: { key: string; label: string; start: Date }[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    out.push({ key: d.toISOString().slice(0, 7), label: d.toLocaleDateString("pt-PT", { month: "short", year: "2-digit", timeZone: "UTC" }), start: d });
  }
  return out;
}
const bucket = (rows: { d: Date }[], months: ReturnType<typeof lastMonths>) => Object.fromEntries(months.map((m) => [m.key, rows.filter((r) => r.d.toISOString().slice(0, 7) === m.key).length]));

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const u = await requirePermission("dashboard.view");
  const { erro } = await searchParams;
  const scope = can(u, "properties.manage") ? {} : { agentId: u.agent?.id ?? "-" };
  const months = lastMonths(6), since = months[0].start;
  const [total, available, sold, rented, pending, featured, clients, owners, inquiries, visitsSched, offers, negotiating, byCat, byLoc, cats, locs, inqRows, visitRows, leadRows, txRows, demo] = await Promise.all([
    db.property.count({ where: scope }), db.property.count({ where: { ...scope, status: "AVAILABLE", published: true } }), db.property.count({ where: { ...scope, status: "SOLD" } }),
    db.property.count({ where: { ...scope, status: "RENTED" } }), db.propertySubmission.count({ where: { status: { in: ["RECEIVED", "REVIEW", "PENDING_INFO"] } } }),
    db.property.count({ where: { ...scope, featured: true, published: true } }), db.lead.count(), db.propertyOwner.count(),
    db.propertyInquiry.count(), db.visit.count({ where: { status: { in: ["PENDING", "CONFIRMED", "RESCHEDULED"] }, date: { gte: new Date() } } }), db.propertyOffer.count(),
    db.lead.count({ where: { stage: { in: ["NEGOTIATION", "PROPOSAL"] } } }),
    db.property.groupBy({ by: ["categoryId"], where: scope, _count: true }), db.property.groupBy({ by: ["locationId"], where: scope, _count: true }),
    db.propertyCategory.findMany(), db.propertyLocation.findMany(),
    db.propertyInquiry.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }), db.visit.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    db.lead.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true, stage: true } }), db.transaction.findMany({ where: { date: { gte: since } }, select: { date: true, amount: true } }),
    db.property.count({ where: { isDemo: true } }),
  ]);
  const inq = bucket(inqRows.map((r) => ({ d: r.createdAt })), months), vis = bucket(visitRows.map((r) => ({ d: r.createdAt })), months);
  const leads = bucket(leadRows.map((r) => ({ d: r.createdAt })), months), won = bucket(leadRows.filter((r) => r.stage === "WON").map((r) => ({ d: r.createdAt })), months);
  const tx = bucket(txRows.map((r) => ({ d: r.date })), months);
  const monthly = months.map((m) => ({ m: m.label, pedidos: inq[m.key], visitas: vis[m.key], leads: leads[m.key], ganhos: won[m.key], transaccoes: tx[m.key] }));
  const totalLeads = leadRows.length, totalWon = leadRows.filter((r) => r.stage === "WON").length;
  return (
    <AdminPage title={`Bem-vindo, ${u.name.split(" ")[0]}`}>
      {erro === "permissao" && <p className="mb-6 border-l-2 border-brand bg-brand/5 p-3 text-sm">Não tem permissão para aceder a essa área.</p>}
      {demo > 0 && <p className="mb-6 border-l-2 border-warn bg-warn/10 p-3 text-sm">Existem {demo} imóveis demonstrativos na base de dados. Remova-os em Configurações antes de publicar.</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
        <Stat label="Total de imóveis" value={total} href="/admin/imoveis" /><Stat label="Disponíveis" value={available} href="/admin/imoveis?status=AVAILABLE" />
        <Stat label="Vendidos" value={sold} href="/admin/imoveis?status=SOLD" /><Stat label="Arrendados" value={rented} href="/admin/imoveis?status=RENTED" />
        <Stat label="Submissões pendentes" value={pending} href="/admin/submissoes" /><Stat label="Em destaque" value={featured} />
        <Stat label="Clientes (CRM)" value={clients} href="/admin/clientes" /><Stat label="Proprietários" value={owners} href="/admin/proprietarios" />
        <Stat label="Pedidos de informação" value={inquiries} href="/admin/crm" /><Stat label="Visitas agendadas" value={visitsSched} href="/admin/visitas" />
        <Stat label="Propostas recebidas" value={offers} href="/admin/propostas" /><Stat label="Negociações activas" value={negotiating} href="/admin/crm" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Imóveis por categoria"><HBar data={cats.map((c) => ({ name: c.name, value: byCat.find((b) => b.categoryId === c.id)?._count ?? 0 }))} /></Panel>
        <Panel title="Imóveis por localização"><HBar data={locs.map((l) => ({ name: l.name, value: byLoc.find((b) => b.locationId === l.id)?._count ?? 0 }))} /></Panel>
        <Panel title="Pedidos e visitas por mês"><Monthly data={monthly} series={[{ key: "pedidos", name: "Pedidos", color: "#C94B49" }, { key: "visitas", name: "Visitas", color: "#202020" }]} /></Panel>
        <Panel title={`Conversão de pedidos em negócios — ${totalLeads ? formatNumber((totalWon / totalLeads) * 100) : 0}% (6 meses)`}>
          <Monthly data={monthly} series={[{ key: "leads", name: "Potenciais clientes", color: "#DA7774" }, { key: "ganhos", name: "Negócios concluídos", color: "#2F7D5B" }]} /></Panel>
        <Panel title="Transacções registadas por mês" className="xl:col-span-2"><Monthly data={monthly} series={[{ key: "transaccoes", name: "Transacções", color: "#C94B49" }]} /></Panel>
      </div>
      <p className="mt-6 text-xs text-muted">Todos os indicadores são calculados a partir dos registos da base de dados.</p>
    </AdminPage>
  );
}
