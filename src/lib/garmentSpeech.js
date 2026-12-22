// Dettatura dei capi nel guardaroba: ascolto (riconoscimento vocale del telefono o del browser)
// e lettura della frase ("camicia celeste, regolare, inverno") nei campi del modulo.
import { LANG, itOf } from "@/i18n";
import { ALL_COLORS } from "@/components/colorEngine";

const TAG = { it: "it-IT", en: "en-US", es: "es-ES", fr: "fr-FR", de: "de-DE", pt: "pt-PT" };
const bridge = () => (typeof window !== "undefined" && window.HueFitSTT) || null;
const WebSR = () => (typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition)) || null;

export function canListen() {
  const b = bridge();
  if (b) { try { return !!b.available(); } catch { return false; } }
  return !!WebSR();
}

/** Avvia l'ascolto. cb: { onState(listening|processing), onPartial(text), onResult(text), onError(code) }. Restituisce stop(). */
export function listen(cb) {
  const b = bridge();
  if (b) {
    window.__huefitSTTState = (s) => cb.onState?.(s);
    window.__huefitSTTPartial = (t) => cb.onPartial?.(t);
    window.__huefitSTTResult = (t) => cb.onResult?.(t);
    window.__huefitSTTError = (e) => cb.onError?.(e);
    try { b.start(TAG[LANG] || "it-IT"); } catch { cb.onError?.("error"); }
    return () => { try { b.stop(); } catch { /* */ } };
  }
  const SR = WebSR();
  if (!SR) { cb.onError?.("unavailable"); return () => {}; }
  const r = new SR();
  r.lang = TAG[LANG] || "it-IT"; r.interimResults = true; r.maxAlternatives = 1; r.continuous = false;
  let final = "", done = false;
  r.onstart = () => cb.onState?.("listening");
  r.onresult = (e) => {
    let t = ""; for (let i = 0; i < e.results.length; i++) { t += e.results[i][0].transcript; if (e.results[i].isFinal) final = t; }
    cb.onPartial?.(t);
  };
  r.onerror = (e) => { done = true; cb.onError?.(e.error === "not-allowed" ? "denied" : e.error === "no-speech" ? "nomatch" : e.error === "network" ? "network" : "error"); };
  r.onend = () => { if (done) return; done = true; final ? cb.onResult?.(final) : cb.onError?.("nomatch"); };
  try { r.start(); } catch { cb.onError?.("error"); }
  return () => { try { r.stop(); } catch { /* */ } };
}

// ── Lettura della frase ──
const norm = (s) => ` ${s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ß]+/g, " ").trim()} `;
// maschile/femminile/plurale: "nera", "neri", "nere" → "ner"; "bianca", "bianchi" → "bianc"
const cut = (w) => w.replace(/(he|hi|es|e|a|i|o|s)$/, "");
const stem = (w) => { if (w.length <= 3) return w; const a = cut(w); return a.length > 4 && /[aeiou]$/.test(a) ? cut(a) : a; };
const stems = (s) => ` ${norm(s).trim().split(" ").map(stem).join(" ")} `;

// [chiave, ...parole in tutte le lingue]
const PIECES = [
  ["top:tshirt", "maglietta", "maglia", "t shirt", "tshirt", "maglione", "felpa", "polo", "top", "canottiera", "camiseta", "playera", "tee", "sweater", "jumper", "sweatshirt", "tee shirt", "pull", "pullover", "sweat", "shirt t", "camisola", "camisa de manga", "pulli", "pullover"],
  ["top:shirt", "camicia", "camicetta", "shirt", "blouse", "button down", "camisa", "chemise", "chemisier", "hemd", "bluse", "blusa"],
  ["bottom:pants", "pantalone", "pantaloni", "jeans", "chino", "chinos", "trousers", "pants", "slacks", "pantalon", "pantalones", "vaqueros", "hose", "jeanshose", "calca", "calcas"],
  ["bottom:gonna", "gonna", "minigonna", "skirt", "falda", "jupe", "rock", "saia"],
  ["jacket", "giacca", "giubbotto", "giubbino", "giaccone", "blazer", "cappotto", "piumino", "bomber", "jacket", "coat", "chaqueta", "abrigo", "americana", "veste", "manteau", "blouson", "jacke", "mantel", "sakko", "casaco", "jaqueta", "casaco", "sobretudo"],
  ["dress", "vestito", "abito", "dress", "vestido", "robe", "kleid"],
  ["belt", "cintura", "cinta", "belt", "cinturon", "ceinture", "gurtel", "guertel", "cinto"],
  ["socks", "calzini", "calze", "calzino", "socks", "sock", "calcetines", "chaussettes", "socken", "meias"],
  ["tie", "cravatta", "tie", "necktie", "corbata", "cravate", "krawatte", "gravata"],
  ["hat", "cappello", "berretto", "cappellino", "basco", "hat", "cap", "beanie", "sombrero", "gorra", "gorro", "chapeau", "casquette", "bonnet", "hut", "mutze", "muetze", "kappe", "chapeu", "bone"],
  ["bag", "borsa", "borsetta", "pochette", "bag", "handbag", "purse", "bolso", "cartera", "sac", "tasche", "handtasche", "bolsa", "mala"],
  ["shoes:stringate", "stringate", "scarpe eleganti", "oxford", "derby", "brogue", "zapatos de cordones", "richelieu", "schnurschuhe", "sapatos sociais"],
  ["shoes:mocassini", "mocassini", "mocassino", "loafer", "loafers", "mocasines", "mocassins", "slipper", "mokassins", "mocassim", "mocassins"],
  ["shoes:sneakers", "sneakers", "sneaker", "scarpe da ginnastica", "ginnastica", "scarpette", "trainers", "zapatillas", "baskets", "turnschuhe", "tenis", "tenis"],
  ["shoes:stivaletti", "stivaletti", "stivaletto", "stivali", "stivale", "boots", "boot", "botines", "botas", "bottines", "bottes", "stiefeletten", "stiefel", "botas", "botins"],
  ["shoes:sandali", "sandali", "sandalo", "infradito", "sandals", "sandal", "sandalias", "sandales", "sandalen", "sandalias", "chinelos"],
  ["shoes:decollete", "decollete", "tacchi", "scarpe col tacco", "pumps", "heels", "tacones", "salones", "escarpins", "pumps", "sapatos de salto", "scarpin"],
  ["shoes:ballerine", "ballerine", "ballerina", "ballet flats", "flats", "bailarinas", "ballerines", "ballerinas", "sapatilhas", "sabrinas"],
  ["shoes:", "scarpe", "scarpa", "shoes", "shoe", "zapatos", "chaussures", "schuhe", "sapatos"],
];
const FITS = [
  ["aderente", "aderente", "attillata", "attillato", "slim", "stretta", "stretto", "skinny", "tight", "fitted", "ajustado", "ajustada", "ceñido", "cenido", "ajuste", "ajuste", "ajusté", "ajuste", "eng", "enganliegend", "tailliert", "justo", "justa", "ajustada"],
  ["regolare", "regolare", "normale", "classica", "classico", "regular", "normal", "standard", "classique", "normale", "regulier", "regulär", "regular"],
  ["oversize", "oversize", "oversized", "larga", "largo", "ampia", "ampio", "comoda", "comodo", "loose", "baggy", "holgado", "holgada", "ample", "weit", "locker", "larga", "folgada"],
];
const SEASONS = [
  ["all", "tutto l anno", "tutte le stagioni", "sempre", "all year", "all seasons", "year round", "todo el ano", "todas las estaciones", "toute l annee", "toutes les saisons", "ganzjahrig", "ganzjaehrig", "das ganze jahr", "alle jahreszeiten", "o ano todo", "todo o ano", "todas as estacoes"],
  ["inverno", "inverno", "invernale", "winter", "invierno", "hiver", "inverno"],
  ["mezza", "mezza stagione", "primavera", "autunno", "autunnale", "spring", "autumn", "fall", "otono", "printemps", "automne", "fruhling", "fruehling", "herbst", "outono", "meia estacao", "entretiempo", "mi saison"],
  ["estate", "estate", "estivo", "estiva", "summer", "verano", "ete", "sommer", "verao"],
];
// sinonimi di colori che le persone dicono ma non sono nomi della tavolozza
const COLOR_SYN = [
  ["blu_navy", "blu scuro", "blu marino", "blu notte scuro", "navy", "dark blue", "azul marino", "bleu marine", "marineblau", "dunkelblau", "azul escuro", "azul marinho"],
  ["celeste", "azzurro chiaro", "light blue", "sky blue", "celeste", "bleu ciel", "hellblau", "azul claro", "azul celeste"],
  ["grigio_chiaro", "grigio perla chiaro", "light grey", "light gray", "gris claro", "gris clair", "hellgrau", "cinza claro"],
  ["grigio_scuro", "dark grey", "dark gray", "gris oscuro", "gris fonce", "dunkelgrau", "cinza escuro"],
  ["marrone", "marrone", "brown", "marron", "braun", "castanho", "cafe", "testa di moro"],
  ["jeans", "denim", "jeans"],
];

function vocab() {
  const v = [];
  for (const [key, c] of Object.entries(ALL_COLORS)) {
    const names = new Set([c.label, itOf(c.label), key.replace(/_/g, " ")]);
    for (const n of names) if (n) v.push([key, n]);
  }
  for (const [key, ...syn] of COLOR_SYN) if (ALL_COLORS[key]) for (const n of syn) v.push([key, n]);
  // le frasi più lunghe prima: "blu navy" vince su "blu", "verde oliva" su "verde"
  return v.map(([k, n]) => [k, stems(n)]).filter(([, n]) => n.trim()).sort((a, b) => b[1].length - a[1].length);
}
let VOCAB = null;

function findAll(text, table) {
  const s = stems(text), hits = [];
  for (const [key, ...words] of table) for (const w of words) {
    const ws = stems(w); let i = s.indexOf(ws);
    while (i >= 0) { hits.push({ key, at: i, len: ws.length }); i = s.indexOf(ws, i + 1); }
  }
  return hits.sort((a, b) => a.at - b.at || b.len - a.len);
}

/**
 * Legge una frase detta a voce. Restituisce { piece, sub, colors, fit, seasons, heard[] } con solo i campi riconosciuti.
 * gender serve a scartare i capi che non esistono per quel genere (gonna e vestito solo donna, calzini e cravatta solo uomo).
 */
export function parseGarment(text, gender, allowed = null) {
  const out = {};
  let s = stems(text);
  // tolgo una parola già usata lasciando gli spazi ai lati, così le parole vicine restano riconoscibili
  const mask = (h) => { s = s.slice(0, h.at + 1) + " ".repeat(h.len - 2) + s.slice(h.at + h.len - 1); };
  // capo: il primo nominato (le parole "scarpe" generiche valgono solo se non c'è un tipo preciso)
  const ph = findAll(text, PIECES).filter((h) => !allowed || allowed.includes(h.key.split(":")[0]));
  const specific = ph.find((h) => h.key !== "shoes:") || ph[0];
  if (specific) {
    const [piece, sub] = specific.key.split(":");
    out.piece = piece;
    if (piece === "top" || piece === "bottom") out.sub = sub;
    if (piece === "shoes" && sub) out.sub = sub;
    if (piece === "bottom" && sub === "gonna" && gender === "uomo") { out.piece = "bottom"; out.sub = "pants"; }
    // "jeans" come capo: tolgo la parola, così non diventa anche il colore (se non è detto altro colore, è colore jeans)
    for (const h of ph) mask(h);
    if (stems(text).includes(stems("jeans"))) out.jeansWord = true;
  }
  // vestibilità e stagioni
  const fh = findAll(text, FITS); if (fh.length) out.fit = fh[0].key;
  for (const h of fh) mask(h);
  const sh = findAll(text, SEASONS);
  if (sh.length) out.seasons = sh.some((h) => h.key === "all") ? ["inverno", "mezza", "estate"] : [...new Set(sh.map((h) => h.key))];
  for (const h of sh) mask(h);
  // colori, nell'ordine in cui sono detti (al massimo 3)
  VOCAB = VOCAB || vocab();
  const cols = [];
  let rest = s;
  const found = [];
  for (const [key, n] of VOCAB) {
    let i = rest.indexOf(n);
    while (i >= 0) { found.push({ key, at: i }); rest = rest.slice(0, i + 1) + " ".repeat(n.length - 2) + rest.slice(i + n.length - 1); i = rest.indexOf(n); }
  }
  for (const f of found.sort((a, b) => a.at - b.at)) if (!cols.includes(f.key)) cols.push(f.key);
  if (!cols.length && out.jeansWord && out.piece === "bottom") cols.push("jeans");
  delete out.jeansWord;
  if (cols.length) out.colors = cols.slice(0, 3);
  return out;
}
