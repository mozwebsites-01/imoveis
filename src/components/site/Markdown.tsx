/** Renderização segura de Markdown simples (## títulos, parágrafos, **negrito**, listas "- "). Sem HTML arbitrário. */
export function Markdown({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
  const inline = (s: string) => s.split(/(\*\*[^*]+\*\*)/g).map((t, i) => (t.startsWith("**") ? <strong key={i}>{t.slice(2, -2)}</strong> : t));
  return (
    <>
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) return <h2 key={i}>{b.slice(3)}</h2>;
        if (b.startsWith("### ")) return <h3 key={i} className="mt-6 text-lg font-semibold">{b.slice(4)}</h3>;
        const lines = b.split("\n");
        if (lines.every((l) => l.startsWith("- "))) return <ul key={i} className="mb-4 list-disc space-y-1 pl-5 text-ink/80">{lines.map((l, k) => <li key={k}>{inline(l.slice(2))}</li>)}</ul>;
        if (lines[0].startsWith("## ")) return <div key={i}><h2>{lines[0].slice(3)}</h2><p>{inline(lines.slice(1).join(" "))}</p></div>;
        return <p key={i}>{inline(b)}</p>;
      })}
    </>
  );
}
