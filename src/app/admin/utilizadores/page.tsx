import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { AdminPage, Table, Td, Panel, ainput } from "@/components/admin/ui";
import { saveUser } from "@/lib/admin-actions";
import { ROLE_LABEL } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
export default async function Page() {
  const me = await requireRole("SUPERADMIN", "ADMIN");
  const users = await db.user.findMany({ where: { role: { key: { not: "CLIENT" } } }, include: { role: true }, orderBy: { createdAt: "asc" } });
  const roles = Object.entries(ROLE_LABEL).filter(([k]) => k !== "CLIENT" && (me.role.key === "SUPERADMIN" || k !== "SUPERADMIN"));
  return (
    <AdminPage title="Utilizadores e permissões" crumbs={[["Utilizadores"]]}>
      <Table head={["Nome", "E-mail", "Função", "Desde"]}>
        {users.map((u) => <tr key={u.id}><Td className="font-semibold">{u.name}</Td><Td>{u.email}</Td>
          <Td>{u.id === me.id || (u.role.key === "SUPERADMIN" && me.role.key !== "SUPERADMIN") ? ROLE_LABEL[u.role.key] : (
            <form action={saveUser} className="flex gap-2"><input type="hidden" name="id" value={u.id} /><select name="role" defaultValue={u.role.key} className={`${ainput} h-8 max-w-52 text-xs`}>{roles.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><button className="text-xs text-brand">Alterar</button></form>)}</Td>
          <Td className="text-xs text-muted">{formatDate(u.createdAt)}</Td></tr>)}
      </Table>
      <Panel title="Adicionar membro da equipa" className="mt-6"><form action={saveUser} className="grid gap-3 md:grid-cols-5">
        <input name="name" placeholder="Nome" required className={ainput} /><input name="email" type="email" placeholder="E-mail" required className={ainput} />
        <input name="password" type="password" minLength={10} placeholder="Palavra-passe inicial (10+)" required className={ainput} autoComplete="new-password" />
        <select name="role" className={ainput}>{roles.filter(([k]) => k !== "CLIENT").map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><button className="btn-dark h-10">Criar</button></form>
        <dl className="mt-6 grid gap-3 text-xs text-muted md:grid-cols-2">
          <div><dt className="font-semibold text-ink dark:text-white">Superadministrador</dt><dd>Controlo total da plataforma.</dd></div><div><dt className="font-semibold text-ink dark:text-white">Administrador</dt><dd>Imóveis, clientes, conteúdos e operações.</dd></div>
          <div><dt className="font-semibold text-ink dark:text-white">Consultor imobiliário</dt><dd>Apenas clientes e imóveis atribuídos.</dd></div><div><dt className="font-semibold text-ink dark:text-white">Editor de conteúdos</dt><dd>Blog e conteúdos institucionais.</dd></div>
        </dl></Panel>
    </AdminPage>
  );
}
