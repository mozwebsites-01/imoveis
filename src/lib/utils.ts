import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...i: ClassValue[]) => twMerge(clsx(i));
export const TZ = "Africa/Maputo";

const nf = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 0 });
export function formatPrice(price: unknown, transaction: string, onRequest = false) {
  if (onRequest || price == null) return "Preço sob consulta";
  const n = Number(price);
  return `${nf.format(n).replace(/\s/g, ".")} MT${transaction === "RENT" ? "/mês" : ""}`;
}
export const formatNumber = (n: number) => nf.format(n).replace(/\s/g, ".");
export function formatDateTime(d: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" }).format(new Date(d));
}
export function formatDate(d: Date | string) {
  return new Intl.DateTimeFormat("pt-PT", { timeZone: TZ, dateStyle: "long" }).format(new Date(d));
}
export function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
export const refFromNumber = (n: number) => `IMO-${String(n).padStart(6, "0")}`;
/** Converte "YYYY-MM-DDTHH:mm" em hora de Maputo (UTC+2, sem horário de verão) para Date UTC. */
export function maputoLocalToUtc(local: string) {
  return new Date(`${local}:00+02:00`);
}
/** Data relativa a agora (desloca em dias). Fora dos componentes para manter a renderização pura. */
export const daysFromNow = (d: number) => new Date(Date.now() + d * 86400_000);
