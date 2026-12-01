import Link from "next/link";
import { Logo } from "@/components/Logo";
export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-5 text-center">
      <div><div className="flex justify-center"><Logo className="h-14 w-auto" /></div>
        <p className="mt-12 font-display text-8xl font-extrabold text-blush">404</p>
        <h1 className="mt-4 text-3xl font-bold">Página não encontrada</h1>
        <p className="mt-3 text-muted">A página que procura não existe ou foi removida.</p>
        <div className="mt-8 flex justify-center gap-3"><Link href="/" className="btn-primary">Voltar ao início</Link><Link href="/imoveis" className="btn-outline">Ver imóveis</Link></div></div>
    </div>
  );
}
