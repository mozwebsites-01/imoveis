"use server";
import { redirect } from "next/navigation";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { ZodError } from "zod";
import { db } from "@/lib/db";
import { createSession, destroySession, getUser, verifyPassword } from "@/lib/auth";
import { rateLimit } from "@/lib/ratelimit";
import { contactSchema, formToObject, inquirySchema, offerSchema, submissionSchema, visitSchema } from "@/lib/validation";
import { maputoLocalToUtc } from "@/lib/utils";
import { getSettings } from "@/lib/settings";
import { notifyTeam } from "@/lib/notify";

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> } | null;
const fail = (message: string, errors?: Record<string, string>): FormState => ({ ok: false, message, errors });
const zodErrors = (e: ZodError) => Object.fromEntries(e.issues.map((i) => [String(i.path[0]), i.message]));
const LIMIT = "Demasiados pedidos. Aguarde um momento e tente novamente.";
/** Campo armadilha anti-spam: bots preenchem, pessoas não. */
const isBot = (fd: FormData) => !!fd.get("$website");

async function createLead(d: { name: string; phone?: string; email?: string; goal?: string; source: string; propertyId?: string; summary: string }) {
  const lead = await db.lead.create({ data: { name: d.name, phone: d.phone, email: d.email, goal: d.goal, source: d.source, propertyId: d.propertyId,
    activities: { create: { type: "WEBSITE", summary: d.summary } } } });
  return lead;
}

export async function subscribeNewsletter(_: FormState, fd: FormData): Promise<FormState> {
  if (!(await rateLimit("nl", 5))) return fail(LIMIT);
  const email = String(fd.get("email") || "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail("E-mail inválido.");
  if (fd.get("consent") !== "on") return fail("É necessário o seu consentimento.");
  await db.newsletterSubscriber.upsert({ where: { email }, update: { consent: true }, create: { email } });
  return { ok: true, message: "Subscrição registada. Obrigado!" };
}

export async function sendContact(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Mensagem enviada." };
  if (!(await rateLimit("contact", 5))) return fail(LIMIT);
  const r = contactSchema.safeParse(formToObject(fd));
  if (!r.success) return fail("Verifique os campos assinalados.", zodErrors(r.error));
  await db.contactMessage.create({ data: r.data });
  const goal = r.data.subject.includes("comprar") ? "BUY" : r.data.subject.includes("alugar") ? "RENT" : /vender|apresentar/.test(r.data.subject) ? "SELL" : "OTHER";
  await createLead({ ...r.data, goal, source: "Formulário de contacto", summary: `${r.data.subject}: ${r.data.message.slice(0, 200)}` });
  await notifyTeam("Nova mensagem de contacto", `${r.data.name} — ${r.data.subject}`);
  return { ok: true, message: "Mensagem enviada. A nossa equipa entrará em contacto consigo." };
}

export async function sendInquiry(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Pedido enviado." };
  if (!(await rateLimit("inquiry", 6))) return fail(LIMIT);
  const r = inquirySchema.safeParse(formToObject(fd));
  if (!r.success) return fail("Verifique os campos assinalados.", zodErrors(r.error));
  const user = await getUser();
  const prop = r.data.propertyId ? await db.property.findUnique({ where: { id: r.data.propertyId }, select: { id: true, reference: true, transaction: true } }) : null;
  await db.propertyInquiry.create({ data: { ...r.data, propertyId: prop?.id, userId: user?.id } });
  await createLead({ name: r.data.name, phone: r.data.phone, email: r.data.email, propertyId: prop?.id,
    goal: prop ? (prop.transaction === "SALE" ? "BUY" : "RENT") : undefined,
    source: r.data.kind === "SEARCH_REQUEST" ? "Pedido de procura" : "Pedido de informação", summary: `${prop ? prop.reference + ": " : ""}${r.data.message.slice(0, 200)}` });
  await notifyTeam("Novo pedido de informação", `${r.data.name} ${prop ? "— " + prop.reference : ""}`);
  return { ok: true, message: r.data.kind === "SEARCH_REQUEST" ? "Pedido de procura registado. Iremos contactá-lo com opções adequadas." : "Pedido enviado. Responderemos com a maior brevidade possível." };
}

export async function requestVisit(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Pedido enviado." };
  if (!(await rateLimit("visit", 5))) return fail(LIMIT);
  const r = visitSchema.safeParse(formToObject(fd));
  if (!r.success) return fail("Verifique os campos assinalados.", zodErrors(r.error));
  const s = await getSettings();
  const date = maputoLocalToUtc(`${r.data.date}T${r.data.time}`);
  if (date.getTime() < Date.now() + 2 * 3600_000) return fail("Escolha uma data futura.", { date: "Data inválida" });
  const dow = new Date(`${r.data.date}T12:00:00+02:00`).getUTCDay();
  if (!s.visitDays.split(",").includes(String(dow)) || !s.visitHours.split(",").includes(r.data.time)) return fail("Horário fora da disponibilidade definida.", { time: "Horário indisponível" });
  const prop = await db.property.findUnique({ where: { id: r.data.propertyId }, select: { id: true, reference: true, agentId: true, transaction: true } });
  if (!prop) return fail("Imóvel não encontrado.");
  const user = await getUser();
  await db.visit.create({ data: { propertyId: prop.id, userId: user?.id, agentId: prop.agentId, name: r.data.name, phone: r.data.phone, email: r.data.email, date, notes: r.data.notes, status: "PENDING" } });
  const lead = await createLead({ name: r.data.name, phone: r.data.phone, email: r.data.email, propertyId: prop.id, goal: prop.transaction === "SALE" ? "BUY" : "RENT", source: "Pedido de visita", summary: `Visita pedida a ${prop.reference} para ${r.data.date} ${r.data.time}` });
  await db.lead.update({ where: { id: lead.id }, data: { stage: "VISIT", agentId: prop.agentId } });
  await notifyTeam("Novo pedido de visita", `${r.data.name} — ${prop.reference} — ${r.data.date} ${r.data.time}`);
  return { ok: true, message: "Pedido de visita enviado. A visita ficará pendente até ser confirmada pela nossa equipa." };
}

export async function sendOffer(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Proposta enviada." };
  if (!(await rateLimit("offer", 4))) return fail(LIMIT);
  const r = offerSchema.safeParse(formToObject(fd));
  if (!r.success) return fail("Verifique os campos assinalados.", zodErrors(r.error));
  const prop = await db.property.findUnique({ where: { id: r.data.propertyId }, select: { id: true, reference: true } });
  if (!prop) return fail("Imóvel não encontrado.");
  await db.propertyOffer.create({ data: { ...r.data, propertyId: prop.id } });
  const lead = await createLead({ name: r.data.name, phone: r.data.phone, email: r.data.email, propertyId: prop.id, goal: "BUY", source: "Proposta de compra", summary: `Proposta para ${prop.reference}: ${r.data.amount} MT` });
  await db.lead.update({ where: { id: lead.id }, data: { stage: "PROPOSAL", budget: r.data.amount } });
  return { ok: true, message: "Proposta recebida. A sua proposta será analisada e não constitui um compromisso de aceitação." };
}

const MAX_FILES = 10, MAX_SIZE = 5 * 1024 * 1024, TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
/** Guarda ficheiros em armazenamento PRIVADO (./storage), nunca em /public. */
async function savePrivateFiles(files: File[], folder: string) {
  const dir = path.join(process.cwd(), "storage", folder);
  await mkdir(dir, { recursive: true });
  const out: string[] = [];
  for (const f of files) {
    const ext = TYPES[f.type];
    if (!ext || f.size > MAX_SIZE) continue;
    const buf = Buffer.from(await f.arrayBuffer());
    // valida assinatura (magic bytes)
    const sig = buf.subarray(0, 12).toString("hex");
    if (!(sig.startsWith("ffd8ff") || sig.startsWith("89504e47") || (sig.startsWith("52494646") && buf.subarray(8, 12).toString() === "WEBP"))) continue;
    const name = `${randomUUID()}.${ext}`;
    await writeFile(path.join(dir, name), buf);
    out.push(`${folder}/${name}`);
  }
  return out;
}

export async function submitProperty(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Submissão recebida." };
  if (!(await rateLimit("submit", 3, 10 * 60_000))) return fail(LIMIT);
  const r = submissionSchema.safeParse(formToObject(fd));
  if (!r.success) return fail("Verifique os campos assinalados.", zodErrors(r.error));
  const files = fd.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0).slice(0, MAX_FILES);
  if (files.some((f) => f.size > MAX_SIZE)) return fail("Cada fotografia deve ter no máximo 5 MB.");
  const user = await getUser();
  const id = randomUUID();
  const photos = await savePrivateFiles(files, `submissions/${id}`);
  const owner = await db.propertyOwner.create({ data: { name: r.data.ownerName, phone: r.data.phone, email: r.data.email } });
  await db.propertySubmission.create({ data: { ...r.data, id, photos: JSON.stringify(photos), userId: user?.id, ownerId: owner.id, status: "RECEIVED" } });
  await createLead({ name: r.data.ownerName, phone: r.data.phone, email: r.data.email, goal: "SELL", source: "Submissão de imóvel", summary: `${r.data.type} em ${r.data.city} — ${r.data.goal}` });
  await notifyTeam("Nova submissão de imóvel", `${r.data.ownerName} — ${r.data.type}, ${r.data.city}`);
  return { ok: true, message: "Submissão recebida. O imóvel será analisado pela nossa equipa e não será publicado automaticamente." };
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  if (!(await rateLimit("login", 8, 5 * 60_000))) return fail(LIMIT);
  const email = String(fd.get("email") || "").trim().toLowerCase(), pw = String(fd.get("password") || "");
  const u = await db.user.findUnique({ where: { email }, include: { role: true } });
  // Só a equipa tem conta: o site público não tem área de utilizadores.
  if (!u || u.role.key === "CLIENT" || !(await verifyPassword(pw, u.passwordHash))) return fail("E-mail ou palavra-passe incorrectos.");
  await createSession(u.id);
  const next = String(fd.get("next") || "");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() { await destroySession(); redirect("/"); }
