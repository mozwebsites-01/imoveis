import Link from "next/link";
/** Logótipo oficial (SVG preservado). Variante "light" apenas troca o subtítulo para branco em fundos escuros. */
export function Logo({ light = false, className = "h-11 w-auto" }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="Imóveis — página inicial" className="shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={light ? "/images/branding/logo-light.svg" : "/images/branding/logo.svg"} alt="Imóveis — Aluguer, Compra & Venda" className={className} width={975} height={405} />
    </Link>
  );
}
