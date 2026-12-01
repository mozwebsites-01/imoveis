import { cache } from "react";
import { db } from "./db";

export const DEFAULT_SETTINGS = {
  companyName: "Imóveis",
  slogan: "O seu futuro começa aqui.",
  address: "Matola, Maputo, Moçambique",
  phone: "", whatsapp: "", email: "", hours: "",
  facebook: "", instagram: "", linkedin: "", tiktok: "", youtube: "",
  heroEyebrow: "O SEU PARCEIRO IMOBILIÁRIO",
  heroTitle: "O seu futuro começa aqui.",
  heroText: "Descubra oportunidades para viver, investir e construir o seu futuro. Encontre o imóvel certo na Matola e em Maputo.",
  heroImage: "/images/fotos/moradia-moderna.jpg",
  aboutText: "Somos uma empresa moçambicana sediada na Matola, dedicada à compra, venda e aluguer de imóveis. Acreditamos que cada propriedade representa uma oportunidade e que encontrar o espaço certo pode transformar vidas, negócios e investimentos.",
  mission: "Facilitar a compra, venda e aluguer de imóveis, aproximando pessoas e oportunidades através de soluções imobiliárias orientadas pela transparência, profissionalismo e confiança.",
  vision: "Ser uma empresa de referência no sector imobiliário em Moçambique, reconhecida pela qualidade do atendimento, credibilidade, inovação e capacidade de oferecer soluções adaptadas às necessidades do mercado.",
  purpose: "Aproximar pessoas das oportunidades imobiliárias que podem transformar as suas vidas, os seus negócios e os seus investimentos.",
  footerText: "Aluguer, compra e venda de imóveis na Matola e em Maputo. Uma abordagem orientada pela confiança, transparência e proximidade.",
  seoTitle: "Imóveis — Aluguer, Compra & Venda na Matola e Maputo",
  seoDescription: "Imobiliária na Matola: casas à venda, casas para alugar, apartamentos em Maputo, terrenos, escritórios e espaços comerciais em Moçambique.",
  privacyPolicy: "", terms: "", cookiePolicy: "", publishingTerms: "",
  visitHours: "09:00,10:00,11:00,14:00,15:00,16:00",
  visitDays: "1,2,3,4,5,6",
};
export type Settings = typeof DEFAULT_SETTINGS;

export const getSettings = cache(async (): Promise<Settings> => {
  try {
    const rows = await db.siteSetting.findMany();
    const s = { ...DEFAULT_SETTINGS } as Record<string, string>;
    for (const r of rows) if (r.key in s) s[r.key] = r.value;
    return s as Settings;
  } catch { return DEFAULT_SETTINGS; }
});
