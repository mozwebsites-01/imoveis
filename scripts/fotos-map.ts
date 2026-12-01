// Mapeamento das 10 fotos Freepik (public/images/fotos) para cada parte do site.
export const F = (n: string) => `/images/fotos/${n}.jpg`;
export const CAT_FOTO: Record<string, string> = {
  moradias: "vivenda-piscina", apartamentos: "predio-residencial", terrenos: "moradia-moderna", escritorios: "cidade",
  lojas: "cidade", armazens: "cidade", condominios: "piscina", empreendimentos: "predio-residencial",
};
const LOC = ["cidade", "predio-residencial", "moradia-moderna", "vivenda-piscina"];
export const locFoto = (i: number) => F(LOC[i % LOC.length]);
const PROP = ["moradia-moderna", "vivenda-piscina", "sala", "cozinha", "quarto", "piscina", "predio-residencial"];
export const propFoto = (n: number) => F(PROP[(n - 1) % PROP.length]);
