"use client";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import { formatPrice } from "@/lib/utils";

const pin = L.divIcon({ className: "", html: `<div style="width:18px;height:18px;border-radius:50%;background:#C94B49;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] });
type P = { id: string; slug: string; title: string; lat: number | null; lng: number | null; price: number | null; transaction: string; priceOnRequest: boolean };

export default function MapView({ items, height = 600 }: { items: P[]; height?: number }) {
  const pts = items.filter((p) => p.lat != null && p.lng != null);
  const center: [number, number] = pts.length ? [pts[0].lat!, pts[0].lng!] : [-25.962, 32.52];
  return (
    <div style={{ height }} className="overflow-hidden border border-line">
      <MapContainer center={center} zoom={12} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {pts.map((p) => (
          <Marker key={p.id} position={[p.lat!, p.lng!]} icon={pin}>
            <Popup><Link href={`/imoveis/${p.slug}`} className="font-semibold">{p.title}</Link><br />{formatPrice(p.price, p.transaction, p.priceOnRequest)}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
/** Mapa de um imóvel: exacto só com autorização; caso contrário, área aproximada. */
export function PropertyMap({ lat, lng, exact }: { lat: number; lng: number; exact: boolean }) {
  return (
    <div className="h-[380px] overflow-hidden border border-line">
      <MapContainer center={[lat, lng]} zoom={exact ? 15 : 14} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
        <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {exact ? <Marker position={[lat, lng]} icon={pin} /> : <Circle center={[lat, lng]} radius={600} pathOptions={{ color: "#C94B49", fillOpacity: 0.12 }} />}
      </MapContainer>
    </div>
  );
}
