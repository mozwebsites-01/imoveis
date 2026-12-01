import { requireUser, can } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminPage } from "@/components/admin/ui";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { propertyFormOptions } from "@/lib/admin-data";
export default async function Page() {
  const u = await requireUser();
  if (!can(u, "properties.manage") && !can(u, "properties.assigned")) redirect("/admin?erro=permissao");
  return <AdminPage title="Novo imóvel" crumbs={[["Imóveis", "/admin/imoveis"], ["Novo"]]}><PropertyForm {...await propertyFormOptions()} canAssign={can(u, "properties.manage")} /></AdminPage>;
}
