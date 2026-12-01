import Link from "next/link";
import { Bell, LayoutDashboard, Building2, Tags, MapPin, UserSquare, Users, KanbanSquare, CalendarCheck, CalendarDays, HandCoins, Inbox, Receipt, Newspaper, Image as ImageIcon, UserCog, Settings, Mail, ScrollText, ExternalLink } from "lucide-react";
import { requireRole, can } from "@/lib/auth";
import { STAFF_ROLES, ROLE_LABEL } from "@/lib/constants";
import { db } from "@/lib/db";
import { logout } from "@/app/actions";
import { markNotificationsRead } from "@/lib/admin-actions";
import { ThemeToggle, ActionButton } from "@/components/admin/client";

export const metadata = { title: "Administração", robots: { index: false, follow: false } };
const NAV: [string, string, React.ElementType, string][] = [
  ["Dashboard", "/admin", LayoutDashboard, "dashboard.view"], ["Imóveis", "/admin/imoveis", Building2, "properties.assigned"],
  ["Categorias", "/admin/categorias", Tags, "categories.manage"], ["Localizações", "/admin/localizacoes", MapPin, "categories.manage"],
  ["Proprietários", "/admin/proprietarios", UserSquare, "owners.manage"], ["Clientes", "/admin/clientes", Users, "crm.manage"],
  ["CRM", "/admin/crm", KanbanSquare, "crm.assigned"], ["Visitas", "/admin/visitas", CalendarCheck, "visits.manage"], ["Agenda", "/admin/agenda", CalendarDays, "crm.assigned"],
  ["Propostas", "/admin/propostas", HandCoins, "crm.manage"], ["Submissões", "/admin/submissoes", Inbox, "properties.manage"],
  ["Mensagens", "/admin/mensagens", Mail, "crm.manage"], ["Transacções", "/admin/transaccoes", Receipt, "properties.manage"],
  ["Testemunhos", "/admin/testemunhos", Newspaper, "content.manage"], ["Media", "/admin/media", ImageIcon, "media.manage"],
  ["Utilizadores", "/admin/utilizadores", UserCog, "settings.manage"], ["Configurações", "/admin/configuracoes", Settings, "content.manage"], ["Auditoria", "/admin/auditoria", ScrollText, "settings.manage"],
];
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await requireRole(...STAFF_ROLES);
  // Notificações gerais do site (contactos de clientes) só para quem gere o CRM.
  const notes = can(u, "crm.manage") ? await db.notification.findMany({ where: { userId: null, read: false }, orderBy: { createdAt: "desc" }, take: 8 }) : [];
  const nav = NAV.filter(([, , , p]) => can(u, p) || (p === "properties.assigned" && can(u, "properties.manage")) || (p === "crm.assigned" && can(u, "crm.manage")));
  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-[#111] dark:text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-white lg:flex dark:border-white/10 dark:bg-[#161616]">
        <Link href="/admin" className="flex h-16 items-center border-b border-line px-5 dark:border-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/branding/logo.svg" alt="Imóveis" className="h-8 w-auto dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/branding/logo-light.svg" alt="Imóveis" className="hidden h-8 w-auto dark:block" />
        </Link>
        <nav className="flex-1 overflow-y-auto p-3"><ul className="space-y-0.5">
          {nav.map(([l, h, I]) => <li key={h}><Link href={h} className="flex items-center gap-3 rounded-[3px] px-3 py-2 text-[13px] text-ink/75 hover:bg-paper hover:text-ink dark:text-white/70 dark:hover:bg-white/5 dark:hover:text-white"><I className="size-4" />{l}</Link></li>)}
        </ul></nav>
        <div className="border-t border-line p-4 text-xs dark:border-white/10"><p className="font-semibold">{u.name}</p><p className="text-muted">{ROLE_LABEL[u.role.key]}</p>
          <form action={logout}><button className="mt-2 text-muted hover:text-brand">Terminar sessão</button></form></div>
      </aside>
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-5 backdrop-blur dark:border-white/10 dark:bg-[#161616]/90">
          <details className="relative lg:hidden"><summary className="list-none text-sm font-semibold">☰ Menu</summary>
            <ul className="absolute left-0 top-8 w-56 border border-line bg-white p-2 shadow-lg dark:bg-[#1b1b1b]">{nav.map(([l, h]) => <li key={h}><Link href={h} className="block px-3 py-2 text-sm">{l}</Link></li>)}</ul></details>
          <form action="/admin/imoveis" className="hidden md:block"><input name="q" placeholder="Pesquisar imóvel ou referência…" className="h-9 w-72 rounded-[3px] border border-line bg-paper px-3 text-sm dark:border-white/10 dark:bg-white/5" /></form>
          <div className="ml-auto flex items-center gap-1">
            <Link href="/" target="_blank" className="grid size-9 place-items-center text-muted hover:text-ink" aria-label="Ver site"><ExternalLink className="size-4" /></Link>
            <ThemeToggle />
            <details className="relative"><summary className="relative grid size-9 cursor-pointer list-none place-items-center text-muted hover:text-ink" aria-label="Notificações"><Bell className="size-4" />{notes.length > 0 && <span className="absolute right-1 top-1 size-2 rounded-full bg-brand" />}</summary>
              <div className="absolute right-0 top-10 w-80 border border-line bg-white p-3 shadow-xl dark:border-white/10 dark:bg-[#1b1b1b]">
                <p className="mb-2 text-xs font-semibold uppercase text-muted">Notificações</p>
                {notes.length === 0 ? <p className="text-sm text-muted">Sem notificações novas.</p> : <ul className="space-y-2">{notes.map((n) => <li key={n.id} className="text-sm"><p className="font-semibold">{n.title}</p><p className="text-muted">{n.body}</p></li>)}</ul>}
                {notes.length > 0 && <ActionButton action={markNotificationsRead} className="mt-3 text-xs text-brand">Marcar como lidas</ActionButton>}
              </div></details>
          </div>
        </header>
        <main className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
