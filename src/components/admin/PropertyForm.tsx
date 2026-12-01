"use client";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { saveProperty } from "@/lib/admin-actions";
import { AField, ainput, atextarea, Panel } from "./ui";
import { ImageOrder } from "./client";
import { PROPERTY_STATUS, CONDITION } from "@/lib/constants";

type Opt = { id: string; name: string };
type P = Partial<{ id: string; title: string; description: string; transaction: string; status: string; categoryId: string; locationId: string; neighborhood: string | null; address: string | null;
  price: number | null; priceOnRequest: boolean; bedrooms: number; suites: number; bathrooms: number; garage: number; parking: number; area: number | null; builtArea: number | null;
  furnished: boolean; inCondominium: boolean; featured: boolean; published: boolean; exactLocation: boolean; condition: string | null; lat: number | null; lng: number | null;
  depositMonths: number | null; advanceMonths: number | null; minContract: number | null; videoUrl: string | null; tourUrl: string | null; ownerId: string | null; agentId: string | null;
  features: string[]; images: string[] }>;

export function PropertyForm({ p = {}, categories, locations, features, owners, agents, canAssign }: { p?: P; categories: Opt[]; locations: Opt[]; features: Opt[]; owners: Opt[]; agents: Opt[]; canAssign: boolean }) {
  const [state, action, pending] = useActionState(saveProperty, null);
  useEffect(() => { if (state && !state.ok) toast.error(state.message); }, [state]);
  const v = (k: keyof P) => (p[k] == null ? undefined : String(p[k]));
  const chk = (k: keyof P, l: string) => <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={k} defaultChecked={!!p[k]} className="accent-[#C94B49]" />{l}</label>;
  const num = (k: keyof P, l: string) => <AField label={l}><input name={k} type="number" step="any" min={0} defaultValue={v(k) ?? (["bedrooms", "suites", "bathrooms", "garage", "parking"].includes(k) ? "0" : undefined)} className={ainput} /></AField>;
  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1fr_340px]" encType="multipart/form-data">
      {p.id && <input type="hidden" name="id" value={p.id} />}
      <div className="space-y-6">
        <Panel title="Informação principal"><div className="grid gap-4 md:grid-cols-2">
          <AField label="Título *" className="md:col-span-2"><input name="title" required defaultValue={v("title")} className={ainput} /></AField>
          <AField label="Descrição *" className="md:col-span-2"><textarea name="description" required rows={8} defaultValue={v("description")} className={atextarea} /></AField>
          <AField label="Transacção"><select name="transaction" defaultValue={v("transaction") ?? "SALE"} className={ainput}><option value="SALE">Venda</option><option value="RENT">Aluguer</option></select></AField>
          <AField label="Categoria"><select name="categoryId" defaultValue={v("categoryId")} className={ainput}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></AField>
          <AField label="Preço (MT; mensal se aluguer)"><input name="price" type="number" min={0} step="any" defaultValue={v("price")} className={ainput} /></AField>
          <div className="flex items-end pb-2">{chk("priceOnRequest", "Preço sob consulta")}</div>
        </div></Panel>
        <Panel title="Localização"><div className="grid gap-4 md:grid-cols-2">
          <AField label="Zona"><select name="locationId" defaultValue={v("locationId")} className={ainput}>{locations.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></AField>
          <AField label="Bairro"><input name="neighborhood" defaultValue={v("neighborhood")} className={ainput} /></AField>
          <AField label="Morada (interna)" className="md:col-span-2"><input name="address" defaultValue={v("address")} className={ainput} /></AField>
          <AField label="Latitude"><input name="lat" type="number" step="any" defaultValue={v("lat")} className={ainput} /></AField>
          <AField label="Longitude"><input name="lng" type="number" step="any" defaultValue={v("lng")} className={ainput} /></AField>
          <div className="md:col-span-2">{chk("exactLocation", "Proprietário autorizou mostrar a localização exacta")}</div>
        </div></Panel>
        <Panel title="Características"><div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {num("area", "Área total (m²)")}{num("builtArea", "Área de construção")}{num("bedrooms", "Quartos")}{num("suites", "Suites")}
          {num("bathrooms", "Casas de banho")}{num("garage", "Garagem")}{num("parking", "Estacionamento")}
          <AField label="Conservação"><select name="condition" defaultValue={v("condition")} className={ainput}><option value="">—</option>{Object.entries(CONDITION).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></AField>
          <div className="col-span-2 flex flex-wrap gap-5 md:col-span-4">{chk("furnished", "Mobilado")}{chk("inCondominium", "Em condomínio")}</div>
        </div>
          <p className="mb-2 mt-6 text-xs font-medium text-muted">Comodidades</p>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{features.map((f) => <label key={f.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="features" value={f.id} defaultChecked={p.features?.includes(f.id)} className="accent-[#C94B49]" />{f.name}</label>)}</div>
        </Panel>
        <Panel title="Condições de aluguer"><div className="grid gap-4 md:grid-cols-3">{num("depositMonths", "Caução (meses)")}{num("advanceMonths", "Pagamento antecipado (meses)")}{num("minContract", "Duração mínima (meses)")}</div></Panel>
        <Panel title="Galeria"><ImageOrder initial={p.images ?? []} />
          <AField label="Carregar fotografias (JPG, PNG, WebP, AVIF — máx. 8 MB)" className="mt-4"><input type="file" name="upload" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="text-sm" /></AField>
          <div className="mt-4 grid gap-4 md:grid-cols-2"><AField label="Vídeo (URL)"><input name="videoUrl" type="url" defaultValue={v("videoUrl")} className={ainput} /></AField><AField label="Visita virtual (URL)"><input name="tourUrl" type="url" defaultValue={v("tourUrl")} className={ainput} /></AField></div>
        </Panel>
      </div>
      <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
        <Panel title="Publicação"><div className="space-y-4">
          <AField label="Estado"><select name="status" defaultValue={v("status") ?? "DRAFT"} className={ainput}>{Object.entries(PROPERTY_STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></AField>
          {chk("published", "Publicado no site")}{chk("featured", "Imóvel em destaque")}
          <button disabled={pending} className="btn-primary w-full">{pending ? "A guardar…" : "Guardar imóvel"}</button>
        </div></Panel>
        <Panel title="Atribuições"><div className="space-y-4">
          <AField label="Proprietário"><select name="ownerId" defaultValue={v("ownerId")} className={ainput}><option value="">—</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></AField>
          {canAssign && <AField label="Consultor"><select name="agentId" defaultValue={v("agentId")} className={ainput}><option value="">—</option>{agents.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></AField>}
        </div></Panel>
      </div>
    </form>
  );
}
