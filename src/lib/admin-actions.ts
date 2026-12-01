"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import { can, requireUser, hashPassword, type SessionUser } from "./auth";
import { audit } from "./audit";
import { propertySchema, formToObject } from "./validation";
import { slugify, refFromNumber, maputoLocalToUtc } from "./utils";
import { DEFAULT_SETTINGS } from "./settings";

export type AState = { ok: boolean; message: string } | null;
const s = (fd: FormData, k: string) => { const v = fd.get(k); return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined; };
const n = (fd: FormData, k: string) => { const v = s(fd, k); return v != null && !isNaN(Number(v)) ? Number(v) : undefined; };

/** Exige permissão no servidor (nunca confiar apenas na interface). */
async function guard(...perms: string[]): Promise<SessionUser> {
  const u = await requireUser();
  if (!perms.some((p) => can(u, p))) throw new Error("Sem permissão para esta acção.");
  return u;
}
/** Consultores só podem gerir imóveis atribuídos. */
async function guardProperty(id: string) {
  const u = await guard("properties.manage", "properties.assigned");
  if (!can(u, "properties.manage")) {
    const p = await db.property.findUnique({ where: { id }, select: { agentId: true } });
    if (!p || p.agentId !== u.agent?.id) throw new Error("Imóvel não atribuído a si.");
  }
  return u;
}
async function guardLead(id: string) {
  const u = await guard("crm.manage", "crm.assigned");
  if (!can(u, "crm.manage")) {
    const l = await db.lead.findUnique({ where: { id }, select: { agentId: true } });
    if (!l || l.agentId !== u.agent?.id) throw new Error("Cliente não atribuído a si.");
  }
  return u;
}

// ---------- Uploads públicos (fotografias de anúncios) ----------
const IMG: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
async function saveUploads(files: File[], dir = "uploads") {
  const out: string[] = [];
  const folder = path.join(process.cwd(), "public", dir);
  await mkdir(folder, { recursive: true });
  for (const f of files) {
    const ext = IMG[f.type];
    if (!ext || f.size > 8 * 1024 * 1024) continue;
    const buf = Buffer.from(await f.arrayBuffer());
    const hex = buf.subarray(0, 12).toString("hex");
    const okSig = hex.startsWith("ffd8ff") || hex.startsWith("89504e47") || buf.subarray(8, 12).toString() === "WEBP" || buf.subarray(4, 12).toString().includes("ftypavif");
    if (!okSig) continue;
    const name = `${randomUUID()}.${ext}`;
    await writeFile(path.join(folder, name), buf);
    out.push(`/${dir}/${name}`);
  }
  return out;
}

// ---------- Imóveis ----------
export async function saveProperty(_: AState, fd: FormData): Promise<AState> {
  const id = s(fd, "id");
  const u = id ? await guardProperty(id) : await guard("properties.manage", "properties.assigned");
  const raw = formToObject(fd, ["priceOnRequest", "furnished", "inCondominium", "featured", "published", "exactLocation"], ["features", "images"]);
  const r = propertySchema.safeParse(raw);
  if (!r.success) return { ok: false, message: r.error.issues.map((i) => `${String(i.path[0])}: ${i.message}`).join("; ") };
  const d = r.data;
  const uploaded = await saveUploads(fd.getAll("upload").filter((f): f is File => f instanceof File && f.size > 0));
  const images = [...d.images, ...uploaded];
  const agentId = can(u, "properties.manage") ? d.agentId || null : u.agent?.id ?? null;
  const data = {
    title: d.title, description: d.description, transaction: d.transaction, status: d.status, categoryId: d.categoryId, locationId: d.locationId,
    neighborhood: d.neighborhood ?? null, address: d.address ?? null, price: d.priceOnRequest ? null : d.price ?? null, priceOnRequest: d.priceOnRequest,
    bedrooms: d.bedrooms, suites: d.suites, bathrooms: d.bathrooms, garage: d.garage, parking: d.parking, area: d.area ?? null, builtArea: d.builtArea ?? null,
    furnished: d.furnished, inCondominium: d.inCondominium, featured: d.featured, published: d.published && d.status !== "DRAFT", exactLocation: d.exactLocation,
    condition: d.condition ?? null, lat: d.lat ?? null, lng: d.lng ?? null, depositMonths: d.depositMonths ?? null, advanceMonths: d.advanceMonths ?? null,
    minContract: d.minContract ?? null, videoUrl: d.videoUrl || null, tourUrl: d.tourUrl || null, ownerId: d.ownerId || null, agentId,
  };
  let pid = id;
  if (id) {
    const before = await db.property.findUniqueOrThrow({ where: { id }, select: { price: true, status: true } });
    await db.$transaction([
      db.property.update({ where: { id }, data: { ...data, features: { set: d.features.map((k) => ({ id: k })) } } }),
      db.propertyImage.deleteMany({ where: { propertyId: id } }),
      db.propertyImage.createMany({ data: images.map((url, order) => ({ propertyId: id, url, order, alt: d.title })) }),
    ]);
    if (String(before.price ?? "") !== String(data.price ?? "")) await db.propertyPriceHistory.create({ data: { propertyId: id, price: data.price } });
    await audit(u.id, "update", "Property", id, { status: [before.status, d.status], price: [String(before.price), String(data.price)] });
  } else {
    const last = await db.property.findFirst({ orderBy: { reference: "desc" }, select: { reference: true } });
    const num = (last ? parseInt(last.reference.slice(4)) : 0) + 1;
    const reference = refFromNumber(num);
    const p = await db.property.create({ data: { ...data, reference, slug: `${slugify(d.title)}-${reference.toLowerCase()}`,
      features: { connect: d.features.map((k) => ({ id: k })) }, images: { create: images.map((url, order) => ({ url, order, alt: d.title })) }, priceHistory: { create: { price: data.price } } } });
    pid = p.id;
    await audit(u.id, "create", "Property", p.id, { reference });
  }
  revalidatePath("/", "layout");
  redirect(`/admin/imoveis/${pid}?guardado=1`);
}

export async function propertyAction(id: string, action: "duplicate" | "archive" | "delete" | "publish" | "unpublish" | "feature" | "unfeature") {
  const u = await guardProperty(id);
  if (action === "duplicate") {
    const p = await db.property.findUniqueOrThrow({ where: { id }, include: { images: true, features: true } });
    const last = await db.property.findFirst({ orderBy: { reference: "desc" }, select: { reference: true } });
    const reference = refFromNumber(parseInt(last!.reference.slice(4)) + 1);
    const { id: _i, createdAt: _c, updatedAt: _u, images, features, reference: _r, slug: _s, ...rest } = p;
    void _i; void _c; void _u; void _r; void _s;
    const copy = await db.property.create({ data: { ...rest, reference, slug: `${slugify(p.title)}-copia-${reference.toLowerCase()}`, title: `${p.title} (cópia)`, status: "DRAFT", published: false, featured: false,
      images: { create: images.map((i) => ({ url: i.url, order: i.order, alt: i.alt })) }, features: { connect: features.map((f) => ({ id: f.id })) } } });
    await audit(u.id, "duplicate", "Property", copy.id, { from: id });
    revalidatePath("/admin/imoveis"); redirect(`/admin/imoveis/${copy.id}`);
  }
  if (action === "delete") {
    if (!can(u, "properties.manage")) throw new Error("Sem permissão.");
    await db.$transaction([db.visit.deleteMany({ where: { propertyId: id } }), db.propertyOffer.deleteMany({ where: { propertyId: id } }), db.transaction.deleteMany({ where: { propertyId: id } }),
      db.propertyInquiry.updateMany({ where: { propertyId: id }, data: { propertyId: null } }), db.lead.updateMany({ where: { propertyId: id }, data: { propertyId: null } }), db.property.delete({ where: { id } })]);
    await audit(u.id, "delete", "Property", id);
    revalidatePath("/", "layout"); redirect("/admin/imoveis");
  }
  const data = { archive: { status: "ARCHIVED", published: false }, publish: { published: true }, unpublish: { published: false }, feature: { featured: true }, unfeature: { featured: false } }[action];
  if (action === "publish") { const p = await db.property.findUnique({ where: { id } }); if (p?.status === "DRAFT") await db.property.update({ where: { id }, data: { status: "AVAILABLE" } }); }
  await db.property.update({ where: { id }, data });
  await audit(u.id, action, "Property", id);
  revalidatePath("/", "layout");
}

// ---------- Taxonomias ----------
export async function saveTaxonomy(kind: "category" | "location" | "feature", fd: FormData) {
  const u = await guard("categories.manage");
  const id = s(fd, "id"), name = s(fd, "name");
  if (!name) return;
  if (kind === "category") {
    const data = { name, slug: s(fd, "slug") || slugify(name), image: s(fd, "image") ?? null, order: n(fd, "order") ?? 0, parentId: s(fd, "parentId") ?? null };
    if (id) await db.propertyCategory.update({ where: { id }, data }); else await db.propertyCategory.create({ data });
  } else if (kind === "location") {
    const data = { name, slug: s(fd, "slug") || slugify(name), province: s(fd, "province") || "Maputo Província", city: s(fd, "city") || name, image: s(fd, "image") ?? null, order: n(fd, "order") ?? 0, featured: fd.get("featured") === "on" };
    if (id) await db.propertyLocation.update({ where: { id }, data }); else await db.propertyLocation.create({ data });
  } else {
    const data = { name, key: s(fd, "key") || slugify(name), icon: s(fd, "icon") || "Check" };
    if (id) await db.propertyFeature.update({ where: { id }, data }); else await db.propertyFeature.create({ data });
  }
  await audit(u.id, id ? "update" : "create", kind, id);
  revalidatePath("/", "layout");
}
export async function deleteTaxonomy(kind: "category" | "location" | "feature", id: string) {
  const u = await guard("categories.manage");
  try {
    if (kind === "category") await db.propertyCategory.delete({ where: { id } });
    if (kind === "location") await db.propertyLocation.delete({ where: { id } });
    if (kind === "feature") await db.propertyFeature.delete({ where: { id } });
  } catch { throw new Error("Não é possível eliminar: existem imóveis associados."); }
  await audit(u.id, "delete", kind, id);
  revalidatePath("/", "layout");
}

// ---------- Proprietários ----------
export async function saveOwner(fd: FormData) {
  const u = await guard("owners.manage");
  const id = s(fd, "id"), name = s(fd, "name");
  if (!name) return;
  const data = { name, phone: s(fd, "phone") ?? null, email: s(fd, "email") ?? null, notes: s(fd, "notes") ?? null };
  const o = id ? await db.propertyOwner.update({ where: { id }, data }) : await db.propertyOwner.create({ data });
  await audit(u.id, id ? "update" : "create", "PropertyOwner", o.id);
  revalidatePath("/admin/proprietarios");
  if (!id) redirect(`/admin/proprietarios/${o.id}`);
}

// ---------- CRM ----------
export async function saveLead(fd: FormData) {
  const u = await guard("crm.manage", "crm.assigned");
  const id = s(fd, "id");
  if (id) await guardLead(id);
  const data = { name: s(fd, "name") || "Sem nome", phone: s(fd, "phone") ?? null, email: s(fd, "email") ?? null, goal: s(fd, "goal") ?? null,
    budget: n(fd, "budget") ?? null, locations: s(fd, "locations") ?? null, propertyType: s(fd, "propertyType") ?? null, source: s(fd, "source") ?? "Manual",
    agentId: can(u, "crm.manage") ? s(fd, "agentId") ?? null : u.agent?.id ?? null, nextFollowUp: s(fd, "nextFollowUp") ? maputoLocalToUtc(s(fd, "nextFollowUp")!) : null,
    propertyId: s(fd, "propertyId") ?? null };
  const l = id ? await db.lead.update({ where: { id }, data }) : await db.lead.create({ data: { ...data, activities: { create: { type: "CREATED", summary: `Criado por ${u.name}` } } } });
  await audit(u.id, id ? "update" : "create", "Lead", l.id);
  revalidatePath("/admin/crm");
  if (!id) redirect(`/admin/crm/${l.id}`);
}
export async function moveLead(id: string, stage: string) {
  const u = await guardLead(id);
  const before = await db.lead.findUniqueOrThrow({ where: { id } });
  await db.lead.update({ where: { id }, data: { stage, activities: { create: { type: "STAGE", summary: `Etapa: ${before.stage} → ${stage} (${u.name})` } } } });
  revalidatePath("/admin/crm");
}
export async function addLeadNote(id: string, fd: FormData) {
  const u = await guardLead(id);
  const body = s(fd, "body"); if (!body) return;
  const type = s(fd, "type") || "NOTE";
  if (type === "NOTE") await db.leadNote.create({ data: { leadId: id, body } });
  else await db.leadActivity.create({ data: { leadId: id, type, summary: `${body} (${u.name})` } });
  revalidatePath(`/admin/crm/${id}`);
}
export async function saveTask(fd: FormData) {
  const u = await guard("crm.manage", "crm.assigned");
  const leadId = s(fd, "leadId");
  if (leadId) await guardLead(leadId);
  const title = s(fd, "title"); if (!title) return;
  await db.task.create({ data: { title, leadId, due: s(fd, "due") ? maputoLocalToUtc(s(fd, "due")!) : null, agentId: can(u, "crm.manage") ? s(fd, "agentId") ?? u.agent?.id : u.agent?.id } });
  revalidatePath("/admin/agenda"); if (leadId) revalidatePath(`/admin/crm/${leadId}`);
}
export async function toggleTask(id: string) {
  const u = await guard("crm.manage", "crm.assigned");
  const t = await db.task.findUniqueOrThrow({ where: { id } });
  if (!can(u, "crm.manage") && t.agentId !== u.agent?.id) throw new Error("Sem permissão.");
  await db.task.update({ where: { id }, data: { done: !t.done } });
  revalidatePath("/admin/agenda"); if (t.leadId) revalidatePath(`/admin/crm/${t.leadId}`);
}

// ---------- Visitas ----------
export async function updateVisit(id: string, fd: FormData) {
  const u = await guard("visits.manage");
  const v = await db.visit.findUniqueOrThrow({ where: { id } });
  if (!can(u, "properties.manage") && v.agentId && v.agentId !== u.agent?.id) throw new Error("Visita não atribuída a si.");
  const date = s(fd, "date");
  const status = s(fd, "status") || v.status;
  await db.visit.update({ where: { id }, data: { status: date && date !== "" ? (status === "PENDING" ? "RESCHEDULED" : status) : status, date: date ? maputoLocalToUtc(date) : undefined,
    agentId: s(fd, "agentId") ?? v.agentId, internal: s(fd, "internal") ?? v.internal } });
  await audit(u.id, "update", "Visit", id, { status });
  revalidatePath("/admin/visitas"); revalidatePath("/admin/agenda");
}

// ---------- Propostas, submissões, transacções ----------
export async function setOfferStatus(id: string, status: string) {
  const u = await guard("crm.manage"); await db.propertyOffer.update({ where: { id }, data: { status } }); await audit(u.id, "status", "PropertyOffer", id, { status }); revalidatePath("/admin/propostas");
}
export async function setSubmissionStatus(id: string, status: string) {
  const u = await guard("properties.manage"); await db.propertySubmission.update({ where: { id }, data: { status } }); await audit(u.id, "status", "PropertySubmission", id, { status }); revalidatePath("/admin/submissoes");
}
/** Cria um rascunho de imóvel a partir de uma submissão (nunca publica automaticamente). */
export async function submissionToDraft(id: string) {
  const u = await guard("properties.manage");
  const sub = await db.propertySubmission.findUniqueOrThrow({ where: { id } });
  const cat = (await db.propertyCategory.findFirst({ where: { name: sub.type } })) ?? (await db.propertyCategory.findFirstOrThrow());
  const loc = (await db.propertyLocation.findFirst({ where: { OR: [{ name: sub.city }, { city: sub.city }] } })) ?? (await db.propertyLocation.findFirstOrThrow());
  const last = await db.property.findFirst({ orderBy: { reference: "desc" }, select: { reference: true } });
  const reference = refFromNumber((last ? parseInt(last.reference.slice(4)) : 0) + 1);
  const title = `${sub.type} — ${sub.city}`;
  const p = await db.property.create({ data: { reference, slug: `${slugify(title)}-${reference.toLowerCase()}`, title, description: sub.description, transaction: sub.goal === "RENT_SUPPORT" ? "RENT" : "SALE",
    status: "DRAFT", published: false, categoryId: cat.id, locationId: loc.id, neighborhood: sub.neighborhood, area: sub.area, bedrooms: sub.bedrooms ?? 0, bathrooms: sub.bathrooms ?? 0,
    price: sub.askingPrice, ownerId: sub.ownerId } });
  await db.propertySubmission.update({ where: { id }, data: { status: "APPROVED" } });
  await audit(u.id, "convert", "PropertySubmission", id, { property: p.id });
  redirect(`/admin/imoveis/${p.id}`);
}
export async function saveTransaction(fd: FormData) {
  const u = await guard("properties.manage");
  const propertyId = s(fd, "propertyId"), amount = n(fd, "amount"), date = s(fd, "date");
  if (!propertyId || amount == null || !date) return;
  const kind = s(fd, "kind") || "SALE";
  await db.transaction.create({ data: { propertyId, amount, kind, date: new Date(`${date}T12:00:00+02:00`), notes: s(fd, "notes") } });
  await db.property.update({ where: { id: propertyId }, data: { status: kind === "SALE" ? "SOLD" : "RENTED" } });
  await audit(u.id, "create", "Transaction", propertyId, { amount, kind });
  revalidatePath("/admin/transaccoes");
}

// ---------- Conteúdos ----------
export async function saveTestimonial(fd: FormData) {
  const u = await guard("content.manage");
  const id = s(fd, "id"), name = s(fd, "name"), body = s(fd, "body");
  if (!name || !body) return;
  const data = { name, body, approved: fd.get("approved") === "on" };
  if (id) await db.testimonial.update({ where: { id }, data }); else await db.testimonial.create({ data });
  await audit(u.id, "save", "Testimonial", id); revalidatePath("/");
}
export async function deleteTestimonial(id: string) { const u = await guard("content.manage"); await db.testimonial.delete({ where: { id } }); await audit(u.id, "delete", "Testimonial", id); revalidatePath("/"); }

export async function saveSettings(_: AState, fd: FormData): Promise<AState> {
  const u = await guard("settings.manage", "content.manage");
  const settingsKeys = ["phone", "whatsapp", "email", "hours", "facebook", "instagram", "linkedin", "tiktok", "youtube", "visitHours", "visitDays", "seoTitle", "seoDescription", "companyName"];
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (!fd.has(key)) continue;
    if (settingsKeys.includes(key) && !can(u, "settings.manage")) continue; // editores só alteram conteúdos
    const value = String(fd.get(key) ?? "").slice(0, 20000);
    await db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  const [hero] = await saveUploads(fd.getAll("heroUpload").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 1));
  if (hero) await db.siteSetting.upsert({ where: { key: "heroImage" }, update: { value: hero }, create: { key: "heroImage", value: hero } });
  await audit(u.id, "update", "SiteSetting");
  revalidatePath("/", "layout");
  return { ok: true, message: "Configurações guardadas." };
}

// ---------- Media ----------
export async function uploadMedia(fd: FormData) {
  const u = await guard("media.manage", "properties.manage", "properties.assigned");
  const urls = await saveUploads(fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 20));
  for (const url of urls) await db.media.create({ data: { url, alt: s(fd, "alt") } });
  await audit(u.id, "upload", "Media", undefined, { count: urls.length });
  revalidatePath("/admin/media");
}
export async function deleteMedia(id: string) {
  const u = await guard("media.manage");
  const m = await db.media.delete({ where: { id } });
  if (m.url.startsWith("/uploads/")) await unlink(path.join(process.cwd(), "public", m.url)).catch(() => {});
  await audit(u.id, "delete", "Media", id); revalidatePath("/admin/media");
}

// ---------- Utilizadores ----------
export async function saveUser(fd: FormData) {
  const u = await requireUser();
  if (!["SUPERADMIN", "ADMIN"].includes(u.role.key)) throw new Error("Sem permissão.");
  const id = s(fd, "id"), roleKey = s(fd, "role") || "AGENT";
  if (roleKey === "CLIENT") throw new Error("Função inválida.");
  if (roleKey === "SUPERADMIN" && u.role.key !== "SUPERADMIN") throw new Error("Apenas o superadministrador pode atribuir esta função.");
  const role = await db.role.findUniqueOrThrow({ where: { key: roleKey } });
  if (id) {
    const target = await db.user.findUniqueOrThrow({ where: { id }, include: { role: true } });
    if (target.role.key === "SUPERADMIN" && u.role.key !== "SUPERADMIN") throw new Error("Sem permissão.");
    if (id === u.id && roleKey !== u.role.key) throw new Error("Não pode alterar a sua própria função.");
    await db.user.update({ where: { id }, data: { roleId: role.id } });
  } else {
    const email = s(fd, "email")?.toLowerCase(), name = s(fd, "name"), pw = s(fd, "password");
    if (!email || !name || !pw || pw.length < 10) throw new Error("Dados inválidos (palavra-passe com 10+ caracteres).");
    const created = await db.user.create({ data: { email, name, roleId: role.id, passwordHash: await hashPassword(pw) } });
    await db.agent.create({ data: { userId: created.id } });
  }
  if (id) await db.agent.upsert({ where: { userId: id }, update: {}, create: { userId: id } });
  await audit(u.id, id ? "role" : "create", "User", id, { role: roleKey });
  revalidatePath("/admin/utilizadores");
}

// ---------- Mensagens e dados de demonstração ----------
export async function markMessage(id: string) { await guard("crm.manage"); await db.contactMessage.update({ where: { id }, data: { handled: true } }); revalidatePath("/admin/mensagens"); }
export async function markNotificationsRead() { await guard("crm.manage"); await db.notification.updateMany({ where: { userId: null, read: false }, data: { read: true } }); revalidatePath("/admin", "layout"); }
export async function clearDemoData() {
  const u = await requireUser();
  if (u.role.key !== "SUPERADMIN") throw new Error("Apenas o superadministrador.");
  const ids = (await db.property.findMany({ where: { isDemo: true }, select: { id: true } })).map((p) => p.id);
  await db.$transaction([db.visit.deleteMany({ where: { propertyId: { in: ids } } }), db.propertyOffer.deleteMany({ where: { propertyId: { in: ids } } }), db.transaction.deleteMany({ where: { propertyId: { in: ids } } }),
    db.propertyInquiry.updateMany({ where: { propertyId: { in: ids } }, data: { propertyId: null } }), db.lead.updateMany({ where: { propertyId: { in: ids } }, data: { propertyId: null } }), db.property.deleteMany({ where: { id: { in: ids } } })]);
  await audit(u.id, "clearDemo", "Property", undefined, { count: ids.length });
  revalidatePath("/", "layout");
}
