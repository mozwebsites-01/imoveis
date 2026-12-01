import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/PublicForms";
import { getUser } from "@/lib/auth";
import { STAFF_ROLES } from "@/lib/constants";
export const metadata = { title: "Acesso da equipa", robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; erro?: string }> }) {
  const u = await getUser();
  if (u && STAFF_ROLES.includes(u.role.key)) redirect("/admin");
  const { next, erro } = await searchParams;
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-5 pb-16 pt-32"><div className="card w-full max-w-md p-8 md:p-10">
      <h1 className="text-3xl font-bold">Acesso da equipa</h1><p className="mt-2 text-sm text-muted">Área reservada à administração da plataforma.</p>
      {erro === "permissao" && <p role="alert" className="mt-4 border-l-2 border-brand bg-brand/5 p-3 text-sm">Esta conta não tem acesso a essa área.</p>}
      <div className="mt-8"><LoginForm next={next} /></div>
    </div></div>
  );
}
