export function waLink(number: string, text: string) {
  const n = number.replace(/\D/g, "");
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}
export const waMessages = {
  info: (t: string, r: string, p: string) => `Olá! Gostaria de obter mais informações sobre o imóvel ${t}, com a referência ${r}, anunciado pelo valor de ${p}.`,
  visit: (t: string, r: string) => `Olá! Gostaria de agendar uma visita ao imóvel ${t}, referência ${r}.`,
  submit: (loc: string) => `Olá! Tenho um imóvel localizado em ${loc} e gostaria de obter informações sobre a possibilidade de venda ou aluguer.`,
  search: () => "Olá! Estou à procura de um imóvel e gostaria de receber informações sobre as opções disponíveis.",
};
