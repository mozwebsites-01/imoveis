import { z } from "zod";
const phone = z.string().trim().min(8, "Telefone inválido").max(20).regex(/^[+\d\s()-]+$/, "Telefone inválido");
const opt = (s: z.ZodString) => s.optional().or(z.literal("").transform(() => undefined));
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Indique o nome").max(120),
  phone: opt(phone), email: opt(z.string().trim().email("E-mail inválido")),
  subject: z.string().min(2).max(80), message: z.string().trim().min(5, "Mensagem demasiado curta").max(3000),
}).refine((d) => d.phone || d.email, { message: "Indique telefone ou e-mail", path: ["phone"] });
export const inquirySchema = z.object({
  propertyId: z.string().optional(), name: z.string().trim().min(2).max(120), phone,
  email: opt(z.string().trim().email()), message: z.string().trim().min(3).max(3000),
  kind: z.enum(["INFO", "SEARCH_REQUEST"]).default("INFO"),
});
export const visitSchema = z.object({
  propertyId: z.string().min(1), name: z.string().trim().min(2).max(120), phone, email: opt(z.string().trim().email()),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), time: z.string().regex(/^\d{2}:\d{2}$/), notes: z.string().max(1000).optional(),
});
export const offerSchema = z.object({
  propertyId: z.string().min(1), name: z.string().trim().min(2).max(120), phone, email: opt(z.string().trim().email()),
  amount: z.coerce.number().positive("Valor inválido"), message: z.string().max(2000).optional(),
});
export const submissionSchema = z.object({
  goal: z.enum(["SELL_SUPPORT", "RENT_SUPPORT", "COMPANY_BUY"]),
  ownerName: z.string().trim().min(2).max(120), phone, email: opt(z.string().trim().email()),
  type: z.string().min(2), province: z.string().min(2), city: z.string().trim().min(2).max(80),
  neighborhood: z.string().max(80).optional(), locationText: z.string().max(200).optional(),
  area: z.coerce.number().nonnegative().optional(), bedrooms: z.coerce.number().int().nonnegative().optional(),
  bathrooms: z.coerce.number().int().nonnegative().optional(), askingPrice: z.coerce.number().nonnegative().optional(),
  description: z.string().trim().min(10, "Descreva o imóvel").max(5000), documentation: z.string().max(1000).optional(),
  contactPref: z.string().max(40).optional(),
});
export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120), email: z.string().trim().toLowerCase().email(),
  phone: opt(phone), password: z.string().min(8, "Mínimo 8 caracteres").max(100),
});
export const propertySchema = z.object({
  title: z.string().trim().min(3).max(160), description: z.string().trim().min(10),
  transaction: z.enum(["SALE", "RENT"]), status: z.string(), categoryId: z.string().min(1), locationId: z.string().min(1),
  neighborhood: z.string().optional(), address: z.string().optional(),
  price: z.coerce.number().nonnegative().optional(), priceOnRequest: z.boolean(),
  bedrooms: z.coerce.number().int().min(0), suites: z.coerce.number().int().min(0), bathrooms: z.coerce.number().int().min(0),
  garage: z.coerce.number().int().min(0), parking: z.coerce.number().int().min(0),
  area: z.coerce.number().min(0).optional(), builtArea: z.coerce.number().min(0).optional(),
  furnished: z.boolean(), inCondominium: z.boolean(), featured: z.boolean(), published: z.boolean(), exactLocation: z.boolean(),
  condition: z.string().optional(), lat: z.coerce.number().optional(), lng: z.coerce.number().optional(),
  depositMonths: z.coerce.number().int().min(0).optional(), advanceMonths: z.coerce.number().int().min(0).optional(),
  minContract: z.coerce.number().int().min(0).optional(), videoUrl: z.string().url().optional().or(z.literal("")),
  tourUrl: z.string().url().optional().or(z.literal("")), ownerId: z.string().optional(), agentId: z.string().optional(),
  features: z.array(z.string()), images: z.array(z.string()),
});
/** Converte FormData em objecto simples (campos vazios -> undefined, checkboxes -> boolean). */
export function formToObject(fd: FormData, bools: string[] = [], arrays: string[] = []) {
  const o: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) {
    if (typeof v !== "string" || k.startsWith("$")) continue;
    if (arrays.includes(k)) { (o[k] ??= [] as string[]); (o[k] as string[]).push(v); continue; }
    o[k] = v === "" ? undefined : v;
  }
  for (const b of bools) o[b] = fd.get(b) === "on" || fd.get(b) === "true";
  for (const a of arrays) o[a] ??= [];
  return o;
}
