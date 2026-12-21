// Guardaroba salvato sul dispositivo (localStorage). Stessa forma che useremo con il login.
import { useEffect, useState } from "react";

const KEY = "huefit_guardaroba_v1";
const EVT = "huefit-wardrobe";
export const WARDROBE_EVT = EVT;

export const SEASONS = [
  { key: "inverno", label: "❄️ Inverno" },
  { key: "mezza", label: "🍂 Primavera Autunno" },
  { key: "estate", label: "🏖️ Estate" },
];

// Tipi di capo del guardaroba (per genere)
export const PIECES = [
  { key: "top", label: "👕 Maglietta/Camicia", short: "Top" },
  { key: "bottom", label: "👖 Pantalone/Gonna", short: "Sotto" },
  { key: "jacket", label: "🧥 Giacca/Giubbotto", short: "Giacca" },
  { key: "shoes", label: "👞 Scarpe", short: "Scarpe" },
  { key: "dress", label: "👗 Vestito", short: "Vestito", female: true },
  { key: "belt", label: "🪢 Cintura", short: "Cintura" },
  { key: "socks", label: "🧦 Calzini", short: "Calzini", male: true },
  { key: "tie", label: "👔 Cravatta", short: "Cravatta", male: true },
  { key: "hat", label: "🎩 Cappello", short: "Cappello" },
  { key: "bag", label: "👜 Borsa", short: "Borsa", female: true },
];
export const piecesFor = (gender) => PIECES.filter((p) => !(gender === "uomo" && p.female) && !(gender === "donna" && p.male));

const empty = () => ({ gender: null, items: [] });
export function loadWardrobe() {
  try {
    const w = JSON.parse(localStorage.getItem(KEY) || "null");
    return w && Array.isArray(w.items) ? { ...empty(), ...w } : empty();
  } catch { return empty(); }
}
function store(w) {
  try { localStorage.setItem(KEY, JSON.stringify(w)); } catch { /* spazio esaurito o non disponibile */ }
  window.dispatchEvent(new CustomEvent(EVT));
  return w;
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function saveItem(item) {
  const w = loadWardrobe();
  const clean = { ...item, colors: (item.colors || []).filter(Boolean).slice(0, 3), seasons: item.seasons?.length ? item.seasons : SEASONS.map((s) => s.key) };
  if (clean.id) w.items = w.items.map((i) => (i.id === clean.id ? clean : i));
  else w.items = [...w.items, { ...clean, id: newId(), added: Date.now() }];
  return store(w);
}
/** Capo momentaneamente non disponibile (da lavare, da stirare…): resta nel guardaroba ma non viene suggerito */
export function setAvailable(id, available) {
  const w = loadWardrobe();
  w.items = w.items.map((i) => (i.id === id ? { ...i, unavailable: !available } : i));
  return store(w);
}
export function setAllAvailable() {
  const w = loadWardrobe();
  w.items = w.items.map(({ unavailable, ...i }) => i);
  return store(w);
}
/** Capi indossati oggi: per qualche giorno il suggerimento propone prima gli altri */
export const today = () => new Date().toISOString().slice(0, 10);
export function setWorn(ids) {
  const w = loadWardrobe(), d = today();
  w.items = w.items.map((i) => (ids.includes(i.id) ? { ...i, worn: d } : i));
  return store(w);
}
/** Sostituisce tutto il guardaroba (dati scaricati dall'account) */
export function replaceWardrobe(w) { return store({ ...empty(), ...w, items: Array.isArray(w?.items) ? w.items : [] }); }
export function removeItem(id) { const w = loadWardrobe(); w.items = w.items.filter((i) => i.id !== id); return store(w); }
export function setWardrobeGender(gender) { return store({ ...loadWardrobe(), gender }); }

/** Hook: il guardaroba aggiornato in tempo reale */
export function useWardrobe() {
  const [w, setW] = useState(loadWardrobe);
  useEffect(() => {
    const on = () => setW(loadWardrobe());
    window.addEventListener(EVT, on); window.addEventListener("storage", on);
    return () => { window.removeEventListener(EVT, on); window.removeEventListener("storage", on); };
  }, []);
  return w;
}
