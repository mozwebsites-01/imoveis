"use client";
import { useSyncExternalStore, useCallback } from "react";
// Favoritos e comparador guardados localmente no navegador do visitante (o site não tem contas de clientes).
const EVT = "imoveis-store";
function read(key: string): string[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
}
const cache: Record<string, { raw: string | null; val: string[] }> = {};
function snapshot(key: string) {
  const raw = typeof window === "undefined" ? null : localStorage.getItem(key);
  if (!cache[key] || cache[key].raw !== raw) cache[key] = { raw, val: read(key) };
  return cache[key].val;
}
const EMPTY: string[] = [];
function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb); window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
}
export function writeList(key: string, v: string[]) { localStorage.setItem(key, JSON.stringify(v)); window.dispatchEvent(new Event(EVT)); }
export function useList(key: "fav" | "compare" | "recent") {
  const list = useSyncExternalStore(subscribe, () => snapshot(`imoveis:${key}`), () => EMPTY);
  const toggle = useCallback((id: string, max?: number) => {
    const cur = read(`imoveis:${key}`);
    if (cur.includes(id)) { writeList(`imoveis:${key}`, cur.filter((x) => x !== id)); return false; }
    if (max && cur.length >= max) return null;
    writeList(`imoveis:${key}`, [...cur, id]); return true;
  }, [key]);
  const set = useCallback((v: string[]) => writeList(`imoveis:${key}`, v), [key]);
  return { list, toggle, set, has: (id: string) => list.includes(id) };
}
