import { requireUser, can } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { AdminPage, Panel, AField, ainput, atextarea } from "@/components/admin/ui";
import { StateForm, ActionButton } from "@/components/admin/client";
import { saveSettings, clearDemoData } from "@/lib/admin-actions";
export default async function Page() {
  const u = await requireUser();
  if (!can(u, "content.manage") && !can(u, "settings.manage")) redirect("/admin?erro=permissao");
  const s = await getSettings(), full = can(u, "settings.manage");
  const demo = await db.property.count({ where: { isDemo: true } });
  const T = (k: keyof typeof s, l: string, rows = 3) => <AField label={l}><textarea name={k} rows={rows} defaultValue={s[k]} className={atextarea} /></AField>;
  const I = (k: keyof typeof s, l: string, ph?: string) => <AField label={l}><input name={k} defaultValue={s[k]} placeholder={ph} className={ainput} /></AField>;
  return (
    <AdminPage title="Configurações e conteúdos" crumbs={[["Configurações"]]}>
      <StateForm action={saveSettings} className="grid gap-6 xl:grid-cols-2">
        <Panel title="Hero e slogan"><div className="grid gap-3">{I("heroEyebrow", "Pequeno título")}{I("heroTitle", "Título principal")}{T("heroText", "Descrição")}{I("slogan", "Slogan")}{I("heroImage", "Imagem do hero (URL)")}
          <AField label="Ou carregar nova imagem do hero"><input type="file" name="heroUpload" accept="image/*" className="text-xs" /></AField></div></Panel>
        <Panel title="Institucional"><div className="grid gap-3">{T("aboutText", "Sobre nós (homepage)", 4)}{T("mission", "Missão")}{T("vision", "Visão")}{T("purpose", "Propósito")}{T("footerText", "Texto do rodapé")}</div></Panel>
        {full && <Panel title="Contactos (deixe vazio enquanto não estiverem confirmados)"><div className="grid gap-3 md:grid-cols-2">{I("companyName", "Nome apresentado")}{I("address", "Localização")}{I("phone", "Telefone", "+258 …")}{I("whatsapp", "WhatsApp (só números, com 258)", "2588…")}{I("email", "E-mail")}{I("hours", "Horário de funcionamento", "Seg–Sex, 08:00–17:00")}</div>
          <p className="mt-3 text-xs text-muted">Sem número de WhatsApp configurado, os botões de WhatsApp ficam ocultos.</p></Panel>}
        {full && <Panel title="Redes sociais (URLs)"><div className="grid gap-3 md:grid-cols-2">{I("facebook", "Facebook")}{I("instagram", "Instagram")}{I("linkedin", "LinkedIn")}{I("tiktok", "TikTok")}{I("youtube", "YouTube")}</div></Panel>}
        {full && <Panel title="SEO"><div className="grid gap-3">{I("seoTitle", "Título SEO")}{T("seoDescription", "Descrição SEO", 2)}</div></Panel>}
        {full && <Panel title="Disponibilidade para visitas (Africa/Maputo)"><div className="grid gap-3">{I("visitHours", "Horários (separados por vírgulas)", "09:00,10:00,14:00")}{I("visitDays", "Dias da semana (0=Dom … 6=Sáb)", "1,2,3,4,5,6")}</div></Panel>}
        <Panel title="Páginas legais (modelos pendentes de revisão jurídica — Markdown)" className="xl:col-span-2"><div className="grid gap-3 md:grid-cols-2">{T("privacyPolicy", "Política de privacidade", 6)}{T("terms", "Termos e condições", 6)}{T("cookiePolicy", "Política de cookies", 6)}{T("publishingTerms", "Condições de publicação e avisos", 6)}</div></Panel>
        <div className="xl:col-span-2"><button className="btn-primary">Guardar configurações</button></div>
      </StateForm>
      {u.role.key === "SUPERADMIN" && (
        <Panel title="Dados de demonstração" className="mt-8">
          <p className="text-sm">Existem <strong>{demo}</strong> imóveis demonstrativos (marcados como fictícios). A remoção não afecta imóveis reais.</p>
          {demo > 0 && <ActionButton action={clearDemoData} confirm={`Eliminar definitivamente os ${demo} imóveis demonstrativos e as visitas/propostas associadas? Esta acção não pode ser anulada.`} success="Dados de demonstração removidos" className="btn mt-4 h-10 bg-brand/10 text-brand">Remover dados de demonstração</ActionButton>}
        </Panel>
      )}
    </AdminPage>
  );
}
