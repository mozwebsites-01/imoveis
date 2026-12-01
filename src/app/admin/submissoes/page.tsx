import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { AdminPage, Badge, toneFor, Panel, ainput } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/client";
import { setSubmissionStatus, submissionToDraft } from "@/lib/admin-actions";
import { SUBMISSION_GOAL, SUBMISSION_STATUS } from "@/lib/constants";
import { formatDateTime, formatPrice } from "@/lib/utils";
export default async function Page({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  await requirePermission("properties.manage");
  const { estado } = await searchParams;
  const subs = await db.propertySubmission.findMany({ where: estado ? { status: estado } : {}, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <AdminPage title="Submissões de imóveis" crumbs={[["Submissões"]]}>
      <form className="mb-5 flex gap-2"><select name="estado" defaultValue={estado} className={`${ainput} max-w-56`}><option value="">Todos os estados</option>{Object.entries(SUBMISSION_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select><button className="btn-dark h-10">Filtrar</button></form>
      <div className="space-y-4">
        {subs.map((s) => {
          const photos: string[] = JSON.parse(s.photos || "[]");
          return (
            <Panel key={s.id} title={`${s.type} — ${s.city}${s.neighborhood ? `, ${s.neighborhood}` : ""}`} action={<Badge tone={toneFor(s.status)}>{SUBMISSION_STATUS[s.status]}</Badge>}>
              <div className="grid gap-4 text-sm md:grid-cols-3">
                <div><p className="text-xs text-muted">Objectivo</p><p className="font-semibold">{SUBMISSION_GOAL[s.goal]}</p><p className="mt-2 text-xs text-muted">Proprietário</p><p>{s.ownerName}<br />{s.phone} {s.email}<br /><span className="text-xs text-muted">Preferência: {s.contactPref}</span></p></div>
                <div><p className="text-xs text-muted">Detalhes</p><p>{s.area ?? "—"} m² · {s.bedrooms ?? "—"} quartos · {s.bathrooms ?? "—"} WC</p><p>Preço pretendido: {s.askingPrice ? formatPrice(s.askingPrice, "SALE") : "—"}</p><p className="text-xs text-muted">{s.province} · {s.locationText}</p><p className="mt-2 text-xs text-muted">Recebido {formatDateTime(s.createdAt)}</p></div>
                <div><p className="text-xs text-muted">Descrição</p><p className="line-clamp-5">{s.description}</p>{s.documentation && <><p className="mt-2 text-xs text-muted">Documentação</p><p>{s.documentation}</p></>}</div>
              </div>
              {photos.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{photos.map((p) => (
                // eslint-disable-next-line @next/next/no-img-element
                <a key={p} href={`/api/private/${p}`} target="_blank"><img src={`/api/private/${p}`} alt="" className="h-20 w-28 object-cover" /></a>))}</div>}
              <div className="mt-4 flex flex-wrap gap-3 border-t border-line pt-4 text-xs dark:border-white/10">
                {Object.entries(SUBMISSION_STATUS).filter(([k]) => k !== s.status).map(([k, l]) => <ActionButton key={k} action={setSubmissionStatus.bind(null, s.id, k)} className="text-brand">{l}</ActionButton>)}
                <ActionButton action={submissionToDraft.bind(null, s.id)} confirm="Criar um rascunho de imóvel (não publicado) a partir desta submissão?" className="ml-auto font-semibold">Criar rascunho de imóvel →</ActionButton>
              </div>
            </Panel>
          );
        })}
        {!subs.length && <p className="text-sm text-muted">Sem submissões.</p>}
      </div>
    </AdminPage>
  );
}
