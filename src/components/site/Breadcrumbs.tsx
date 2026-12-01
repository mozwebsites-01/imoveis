import Link from "next/link";
export function Breadcrumbs({ items }: { items: [string, string?][] }) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "";
  const ld = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([n, h], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: h ? base + h : undefined })) };
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map(([n, h], i) => (
          <li key={i} className="flex items-center gap-1.5">{i > 0 && <span aria-hidden>/</span>}{h ? <Link href={h} className="hover:text-ink">{n}</Link> : <span className="text-ink" aria-current="page">{n}</span>}</li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </nav>
  );
}
