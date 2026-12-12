// Lingue di HueFit. I testi nel codice sono in italiano: il plugin di build li avvolge in __t()/__tt()
// e qui li traduco con il dizionario della lingua scelta (se una frase manca, resta in italiano).
import en from "../i18n/en.json";
import es from "../i18n/es.json";
import fr from "../i18n/fr.json";
import de from "../i18n/de.json";
import pt from "../i18n/pt.json";

export const LANGS = [
  { code: "it", name: "Italiano", flag: "🇮🇹" },
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "de", name: "Deutsch", flag: "🇩🇪" },
  { code: "pt", name: "Português", flag: "🇵🇹" },
];
const DICTS = { en, es, fr, de, pt };
const KEY = "huefit_lingua";

function detect() {
  try { const s = localStorage.getItem(KEY); if (s && LANGS.some((l) => l.code === s)) return s; } catch { /* ignore */ }
  const prefs = (typeof navigator !== "undefined" && (navigator.languages?.length ? navigator.languages : [navigator.language])) || [];
  for (const p of prefs) { const c = String(p || "").slice(0, 2).toLowerCase(); if (LANGS.some((l) => l.code === c)) return c; }
  return "en"; // lingua del telefono non supportata: inglese
}

export const LANG = detect();
const DICT = DICTS[LANG] || null;
try { document.documentElement.lang = LANG; } catch { /* ignore */ }

/** Cambia lingua: la salvo e ricarico l'app, così tutti i testi (anche quelli già pronti) passano alla nuova lingua */
export function setLang(code) {
  try { localStorage.setItem(KEY, code); } catch { /* ignore */ }
  location.reload();
}

export function __t(s) {
  if (!DICT || typeof s !== "string") return s;
  const v = DICT[s];
  if (v) return v;
  // testo con un'emoji davanti ("👕 Maglia"): traduco il resto
  const m = /^(\S+)\s+([\s\S]+)$/.exec(s);
  if (m && !/\p{L}/u.test(m[1])) { const w = DICT[m[2]]; if (w) return `${m[1]} ${w}`; }
  return s;
}

let REV = null;
/** Testo italiano di un testo già tradotto (se non lo trovo, lo restituisco com'è) */
export function itOf(s) {
  if (!DICT) return s;
  if (!REV) { REV = {}; for (const [k, v] of Object.entries(DICT)) if (!(v in REV)) REV[v] = k; }
  return REV[s] || s;
}

export function __tt(key, vals) {
  const tpl = (DICT && DICT[key]) || key;
  return tpl.replace(/\{(\d+)\}/g, (_, i) => String(vals[+i]));
}
