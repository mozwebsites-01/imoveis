import { NextResponse, type NextRequest } from "next/server";
// Protecção de primeira linha: sem cookie de sessão, redirecciona para login.
// A autorização efectiva (funções/permissões) é sempre validada no servidor em cada página/acção.
export function proxy(req: NextRequest) {
  if (!req.cookies.get("imoveis_session")) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/admin/:path*"] };
