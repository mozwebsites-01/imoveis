import { Breadcrumbs } from "./Breadcrumbs";
export function CatalogShell({ title, text, crumbs, children }: { title: string; text?: string; crumbs: [string, string?][]; children: React.ReactNode }) {
  return (
    <div className="bg-white pb-24 pt-28">
      <div className="container-x">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-4 text-3xl font-bold md:text-5xl">{title}</h1>
        {text && <p className="mt-3 max-w-2xl text-muted">{text}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </div>
  );
}
