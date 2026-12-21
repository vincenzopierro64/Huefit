// ─────────────────────────────────────────────────────────────
// MOTORE DELLE REGOLE (unico punto di verità)
//
// Ogni capo/accessorio è un "pezzo". Per ogni pezzo:
//   1. candidates(): i colori ammessi per occasione, fascia oraria e genere;
//   2. compatible(): regola simmetrica tra due pezzi (es. scarpe ↔ cintura);
//   3. options():   candidati compatibili con TUTTI gli altri pezzi già scelti.
// normalize() rende l'outfit sempre coerente: un pezzo non più compatibile
// viene sostituito (se obbligatorio) o tolto (se facoltativo).
// Così ogni scelta aggiorna automaticamente tutte le altre liste.
// ─────────────────────────────────────────────────────────────
import {
  ALL_COLORS,
  getTopColors,
  getPantsColors,
  getColorsForGarment,
  getMatchingPantsColors,
  getMatchingColorsForPair,
  getTieColors,
  getHatColors,
  getDressColors,
  getCollantColors,
  getBorsaColors,
  getGioielliColors,
  filterByTimeSlot,
  colorsGoTogether,
  cleanGarmentColors,
} from "@/components/colorEngine";
import { pairOK, outfitOK, timeAllows, sortForTime, sortColors, isTailorNeutral, shoeColorAllowed, multiOK, accentsOf } from "@/engine/style";

export const OCCASIONS = ["formale", "semiformale", "casual"];
export const STARTING_PIECES = ["top", "bottom", "shoes", "jacket"];

export const PIECE_LABELS = {
  top: "Maglietta / Camicia",
  bottom: "Pantalone",
  shoes: "Scarpe",
  jacket: "Giacca / Giubbotto",
  dress: "Vestito",
  socks: "Calzini",
  belt: "Cintura",
  hat: "Cappello",
  tie: "Cravatta",
  collant: "Collant",
  bag: "Borsa",
  jewels: "Gioielli",
};

// Ordine in cui i pezzi vengono resi coerenti (prima i capi principali)
export const ORDER = ["dress", "top", "bottom", "jacket", "shoes", "belt", "socks", "tie", "collant", "bag", "jewels", "hat"];

const cat = (k) => ALL_COLORS[k]?.category || "";
const isNeutral = (k) => cat(k).startsWith("neutral");
const isBrownish = (k) => ["brown", "earth"].includes(cat(k)) || ["cuoio", "cognac", "tabacco", "cammello", "marrone", "marrone_scuro", "cioccolato"].includes(k);
const isDarkLeather = (k) => ["nero", "blu_navy", "blu_notte", "bordeaux", "grigio_scuro", "antracite"].includes(k);
const uniq = (a) => [...new Set(a)].filter((c) => ALL_COLORS[c]);

function lightness(k) {
  const hex = ALL_COLORS[k]?.hex;
  if (!hex) return 0.5;
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

// Fascia oraria: i metalli (gioielli) non sono soggetti al filtro
// Fascia oraria e formalità secondo il codice di stile (i metalli non sono soggetti)
function timeFilter(list, piece, ctx) {
  const ok = (c) => cat(c) === "metal" || (timeAllows(piece, c, ctx) && (piece !== "shoes" || !ctx.shoeType || shoeColorAllowed(ctx.shoeType, c)));
  return sortForTime(uniq(list.filter(ok)), piece, ctx);
}

const SOCKS = {
  formale: ["nero", "grigio_scuro", "blu_navy", "antracite", "blu_notte", "grigio", "marrone_scuro", "beige", "bordeaux"],
  semiformale: ["nero", "grigio_scuro", "blu_navy", "antracite", "grigio", "beige", "marrone_scuro", "marrone", "tabacco", "cammello", "verde_scuro", "verde_oliva", "prugna", "bordeaux", "blu_notte", "grigio_chiaro"],
  casual: ["nero", "grigio_scuro", "grigio", "grigio_chiaro", "bianco", "blu_navy", "jeans", "beige", "marrone_scuro", "marrone", "tabacco", "cammello", "verde_oliva", "verde_militare", "senape", "rosso", "verde_bosco", "blu", "panna", "ocra", "bordeaux", "tortora"],
};
const BELTS = {
  formale: ["nero", "marrone_scuro", "bordeaux", "cioccolato"],
  semiformale: ["nero", "marrone_scuro", "marrone", "cognac", "cuoio", "tabacco", "bordeaux", "blu_navy", "cioccolato"],
  casual: ["nero", "marrone_scuro", "marrone", "cognac", "cuoio", "tabacco", "bordeaux", "blu_navy", "beige", "verde_oliva", "grigio", "bianco"],
};

/** Il pezzo esiste in questo contesto? */
export function applies(piece, ctx) {
  const female = ctx.gender === "donna";
  const dress = female && ctx.outfitType === "dress";
  switch (piece) {
    case "dress": return dress;
    case "top": case "bottom": return !dress;
    case "shoes": case "jacket": case "belt": case "hat": return true;
    case "socks": // niente calze con i sandali, calza invisibile con mocassini e pantalone corto
      return !female && (ctx.shoesStyle || "closed") !== "open" && ctx.shoeType !== "sandali" && !(ctx.shoeType === "mocassini" && ctx.pantsLength === "short");
    case "tie": return !female && (ctx.occasion === "formale" || ctx.occasion === "semiformale") && (ctx.topType || "shirt") === "shirt";
    // i collant esistono solo sotto gonna o vestito, con scarpe chiuse, nel formale e nel business casual
    case "collant": return female && (ctx.outfitType === "dress" || ctx.bottomType === "gonna")
      && (ctx.shoesStyle || "closed") === "closed" && (ctx.occasion === "formale" || ctx.occasion === "semiformale");
    case "bag": case "jewels": return female;
    default: return false;
  }
}

/** Colori ammessi per il pezzo, prima delle compatibilità con gli altri pezzi */
export function candidates(piece, ctx) {
  const o = OCCASIONS.includes(ctx.occasion) ? ctx.occasion : "casual";
  let list;
  switch (piece) {
    case "top": list = getTopColors(o); break;
    case "bottom": list = getPantsColors(o); break;
    case "shoes": list = getColorsForGarment(o, "shoes"); break;
    case "jacket": list = getColorsForGarment(o, "jacket"); break;
    case "dress": return sortColors(getDressColors(o, ctx.timeSlot));
    case "socks": list = SOCKS[o]; break;
    case "belt": list = BELTS[o]; break;
    case "hat": list = cleanGarmentColors(getHatColors(o, "grigio", "grigio")); break;
    case "tie": list = cleanGarmentColors(getTieColors(o)); break;
    case "collant": return sortColors(getCollantColors(o));
    case "bag": list = getBorsaColors(o); break;
    case "jewels": return getGioielliColors(o);
    default: return [];
  }
  return timeFilter(list, piece, ctx);
}

const pair = (a, b, x, y) => (a === x && b === y) || (a === y && b === x);

/** Regola simmetrica: il colore ca del pezzo a sta bene col colore cb del pezzo b? */
export function compatible(ctx, a, ca, b, cb) {
  if (!ca || !cb || a === b) return true;
  return pairOK(ctx, a, ca, b, cb) && harmony(ctx, a, ca, b, cb);
}

/** Armonia cromatica (coppie collaudate) */
function harmony(ctx, a, ca, b, cb) {
  // abito formale maschile: la giacca si abbina come il pantalone dello stesso abito
  if (ctx.occasion === "formale" && ctx.gender !== "donna" && (a === "jacket" || b === "jacket") && a !== "bottom" && b !== "bottom") {
    const other = a === "jacket" ? b : a;
    if (other === "top" || other === "shoes") return harmony(ctx, other, a === "jacket" ? cb : ca, "bottom", a === "jacket" ? ca : cb);
  }
  const o = ctx.occasion;
  const [pa, xa, pb, xb] = [a, ca, b, cb];
  const val = (p) => (p === pa ? xa : xb);

  // Capi principali
  if (pair(pa, pb, "top", "bottom")) {
    if (getMatchingPantsColors(o, val("top")).includes(val("bottom"))) return true;
    // nel formale una camicia chiara sta con ogni abito scuro o neutro
    return o === "formale" && isTailorNeutral(val("bottom")) && colorsGoTogether(val("top"), val("bottom"));
  }
  if (pair(pa, pb, "shoes", "top") || pair(pa, pb, "shoes", "bottom") || pair(pa, pb, "shoes", "dress")) {
    const other = pa === "shoes" ? pb : pa;
    const shoes = val("shoes"), oc = val(other);
    const listed = getMatchingColorsForPair(o, other === "dress" ? "top" : other === "bottom" ? "pants" : "top", "shoes", oc).includes(shoes);
    if (o === "formale") return listed;
    return listed || (colorsGoTogether(shoes, oc) && (isNeutral(shoes) || isBrownish(shoes) || isDarkLeather(shoes) || o === "casual"));
  }
  if (pair(pa, pb, "jacket", "top") || pair(pa, pb, "jacket", "dress")) {
    const other = pa === "jacket" ? pb : pa;
    const j = val("jacket"), t = val(other);
    if (j === t && !isNeutral(j)) return false;
    return colorsGoTogether(j, t);
  }
  if (pair(pa, pb, "jacket", "bottom")) {
    const j = val("jacket"), p = val("bottom");
    if (o === "formale") return j === p || (isNeutral(j) && isNeutral(p)) || ["blu_navy", "blu_notte"].includes(j);
    return colorsGoTogether(j, p);
  }
  if (pair(pa, pb, "jacket", "shoes")) return colorsGoTogether(val("jacket"), val("shoes"));

  // Cintura e scarpe: regola della pelle
  if (pair(pa, pb, "belt", "shoes")) {
    const be = val("belt"), sh = val("shoes");
    if (o === "formale") return be === sh;
    if (o === "semiformale") return be === sh || (isBrownish(be) && isBrownish(sh)) || (isDarkLeather(be) && isDarkLeather(sh));
    return be === sh || colorsGoTogether(be, sh);
  }
  if (pair(pa, pb, "belt", "bottom")) return val("belt") !== val("bottom") || isNeutral(val("belt"));

  // Calzini: decide il codice di stile (continuano il pantalone o la scarpa)
  if (pa === "socks" || pb === "socks") return true;

  // Cravatta: deve staccare dalla camicia e armonizzarsi
  if (pair(pa, pb, "tie", "top")) {
    const t = val("tie"), sh = val("top");
    return t !== sh && colorsGoTogether(t, sh) && Math.abs(lightness(t) - lightness(sh)) > 0.12;
  }
  if (pair(pa, pb, "tie", "jacket")) return val("tie") !== val("jacket") || !isNeutral(val("tie"));
  if (pa === "tie" || pb === "tie") return true;

  // Gioielli: oro con palette calde, argento con palette fredde
  if (pa === "jewels" || pb === "jewels") {
    const j = val("jewels"), other = pa === "jewels" ? pb : pa;
    if (!["top", "dress"].includes(other)) return true;
    const c = cat(val(other));
    if (lightness(val(other)) < 0.4) return true; // colori profondi (blu navy, bordeaux…): oro e argento stanno bene entrambi
    if (["warm", "earth", "red", "brown", "pink"].includes(c)) return j !== "argento";
    if (["blue", "green", "purple"].includes(c)) return j !== "oro" && j !== "oro_rosa";
    return true;
  }

  // Collant: armonia con scarpe e vestito/gonna
  if (pa === "collant" || pb === "collant") {
    const other = pa === "collant" ? pb : pa;
    if (!["shoes", "dress", "bottom"].includes(other)) return true;
    return isNeutral(val("collant")) || colorsGoTogether(val("collant"), val(other));
  }

  // Borsa, cappello e casi restanti: armonia cromatica
  return colorsGoTogether(ca, cb);
}

/** Regola delle 3 tonalità (solo casual): non più di 3 famiglie di colori vivaci */
const VIVID = new Set(["red", "pink", "purple", "warm", "earth", "blue", "green"]);
function vividFamilies(colors) {
  return new Set(colors.filter(Boolean).map(cat).filter((c) => VIVID.has(c)));
}

/**
 * Opzioni per un pezzo, compatibili con tutti gli altri pezzi già scelti.
 * outfit: { piece: colorKey }  (solo il colore principale)
 * locked: pezzi di partenza scelti dall'utente (hanno priorità)
 */
export function options(piece, ctx, outfit, locked = []) {
  if (!applies(piece, ctx)) return [];
  const base = candidates(piece, ctx);
  const others = Object.entries(outfit).filter(([p, c]) => p !== piece && c && applies(p, ctx));
  const fits = (c, list) => list.every(([p, oc]) => compatible(ctx, piece, c, p, oc) && multiOK(ctx, piece, c, p, oc));
  // Regole sull'insieme: valgono rispetto ai capi più importanti (e a quelli di partenza)
  const rank = ORDER.indexOf(piece);
  const above = (lockedOnly) => Object.fromEntries(others.filter(([p]) => locked.includes(p) || (!lockedOnly && ORDER.indexOf(p) < rank)));
  const whole = (c, lockedOnly) => outfitOK(ctx, piece, { ...above(lockedOnly), [piece]: c });
  const lockedOthers = others.filter(([p]) => locked.includes(p));
  let list = base.filter((c) => fits(c, others) && whole(c, false));
  if (!list.length && !isRequired(piece, ctx)) return [];   // meglio nessun accessorio che uno sbagliato
  if (!list.length) list = base.filter((c) => fits(c, lockedOthers) && whole(c, true));
  if (!list.length) list = base.filter((c) => fits(c, lockedOthers));
  if (!list.length) list = base;
  return list;
}

/** Pezzi che devono sempre avere un colore (il resto è facoltativo) */
export function isRequired(piece, ctx) {
  if (piece === "dress" || piece === "top" || piece === "bottom" || piece === "shoes") return applies(piece, ctx);
  if (piece === "socks") return applies("socks", ctx);
  if (piece === "jacket") return ctx.occasion === "formale" && ctx.gender !== "donna"; // l'abito formale ha la giacca
  return false;
}

/**
 * Rende l'outfit coerente. Pezzi bloccati (di partenza) non vengono toccati.
 * Restituisce un nuovo oggetto; pezzi non applicabili vengono rimossi.
 */
export function normalize(ctx, outfit, locked = []) {
  let cur = { ...outfit };
  for (const p of Object.keys(cur)) if (!applies(p, ctx)) delete cur[p];
  for (let pass = 0; pass < 4; pass++) {
    let changed = false;
    for (const p of ORDER) {
      if (!applies(p, ctx) || locked.includes(p)) continue;
      const opts = options(p, ctx, cur, locked);
      const v = cur[p] ?? null;
      if (v && !opts.includes(v)) { cur[p] = isRequired(p, ctx) ? (opts[0] ?? null) : null; changed = true; }
      else if (!v && isRequired(p, ctx) && opts.length) { cur[p] = opts[0]; changed = true; }
    }
    if (!changed) break;
  }
  return cur;
}

// ─────────────────────────────────────────────────────────────
// Risultato dell'abbinamento veloce: contano SOLO i capi scelti dall'utente.
// Un capo non ancora scelto non ha colore e non restringe gli altri.
// ─────────────────────────────────────────────────────────────

/** Toglie dai capi scelti quelli che non esistono più o non sono più coerenti (es. dopo aver cambiato tipo di scarpe): tornano "da scegliere" */
export function settle(ctx, chosen, locked = []) {
  const out = {};
  const order = [...locked, ...ORDER.filter((p) => !locked.includes(p))].filter((p) => p in chosen && applies(p, ctx));
  for (const p of order) {
    if (chosen[p] === null) { if (!isRequired(p, ctx)) out[p] = null; continue; }
    if (locked.includes(p) || strictOptions(p, ctx, out).includes(chosen[p])) out[p] = chosen[p];
  }
  return out;
}

// Regole d'insieme. La regola delle calze (continuano pantalone o scarpe) o riprendono la maglia) si può giudicare solo quando ci sono tutti:
// se ne manca uno si rimanda, e canComplete() garantisce che esista ancora un colore adatto per quel capo.
const wholeOK = (ctx, view) => {
  if (!outfitOK(ctx, "top", view)) return false;
  return !view.socks || !view.top || !view.bottom || !view.shoes || outfitOK(ctx, "socks", view);
};

// Memoria dei calcoli già fatti: a parità di occasione, orario e tipi di capo, i colori ammessi e le coppie non cambiano
// (i capi multicolore, ctx.multi, si controllano a parte)
const MEMO = new WeakMap(), BY_KEY = new Map();
function memo(ctx) {
  let m = MEMO.get(ctx);
  if (!m) {
    const { multi, ...base } = ctx, key = JSON.stringify(Object.entries(base).sort());
    if (!BY_KEY.has(key)) BY_KEY.set(key, { cand: {}, pair: new Map() });
    MEMO.set(ctx, (m = BY_KEY.get(key)));
  }
  return m;
}
const cand = (piece, ctx) => { const m = memo(ctx); return (m.cand[piece] ||= candidates(piece, ctx)); };
function pairFits(ctx, a, ca, b, cb) {
  const { pair: P } = memo(ctx), k = `${a}|${ca}|${b}|${cb}`;
  let v = P.get(k);
  if (v === undefined) P.set(k, (v = compatible(ctx, a, ca, b, cb)));
  return v && multiOK(ctx, a, ca, b, cb);
}

/** Colori di un pezzo coerenti con TUTTI i capi già scelti, senza ripieghi */
export function strictOptions(piece, ctx, chosen) {
  const others = Object.entries(chosen).filter(([p, c]) => p !== piece && c && applies(p, ctx));
  const all = Object.fromEntries(others);
  return cand(piece, ctx).filter((c) => others.every(([p, oc]) => pairFits(ctx, piece, c, p, oc)) && wholeOK(ctx, { ...all, [piece]: c }));
}

/** Con i capi scelti si può ancora completare l'outfit con tutti i capi obbligatori? */
export function canComplete(ctx, chosen) {
  const have = Object.entries(chosen).filter(([p, c]) => c && applies(p, ctx));
  // per ogni capo mancante, i colori che stanno bene con quelli scelti: si parte dal capo con meno possibilità
  const doms = ORDER.filter((p) => isRequired(p, ctx) && !chosen[p])
    .map((p) => [p, cand(p, ctx).filter((c) => have.every(([q, oc]) => pairFits(ctx, p, c, q, oc)))]);
  const go = (left, cur) => {
    if (!left.length) return true;
    if (left.some(([, l]) => !l.length)) return false;
    const [[p, list], ...rest] = [...left].sort((a, b) => a[1].length - b[1].length);
    return list.some((c) => {
      const next = { ...cur, [p]: c };
      return wholeOK(ctx, next) && go(rest.map(([q, l]) => [q, l.filter((x) => pairFits(ctx, q, x, p, c))]), next);
    });
  };
  return go(doms, Object.fromEntries(have));
}

/** Colori da proporre: coerenti con i capi scelti e che non portano a un vicolo cieco per quelli ancora da scegliere */
export function openOptions(piece, ctx, chosen) {
  const rest = { ...chosen }; delete rest[piece];
  const list = strictOptions(piece, ctx, rest);
  const safe = list.filter((c) => canComplete(ctx, { ...rest, [piece]: c }));
  // un capo facoltativo che impedirebbe di trovare quelli obbligatori non si propone
  if (safe.length || !isRequired(piece, ctx)) return safe;
  return list.length ? list : options(piece, ctx, rest, Object.keys(rest));
}

/** Riempie i capi obbligatori mancanti con i colori consigliati, senza toccare quelli scelti */
export function complete(ctx, chosen) {
  const cur = { ...chosen };
  for (const p of ORDER) {
    if (!isRequired(p, ctx) || cur[p]) continue;
    const opts = openOptions(p, ctx, cur);
    // calzini: tono su tono col pantalone quando si può
    cur[p] = (p === "socks" && opts.includes(cur.bottom) ? cur.bottom : opts[0]) ?? null;
  }
  return cur;
}

/** Colori del secondo capo di partenza, dato il primo */
export function secondStartOptions(ctx, g1, c1, g2) {
  return options(g2, ctx, { [g1]: c1 }, [g1]);
}

/** Etichetta leggibile di un pezzo nel contesto (gonna, camicia/maglietta…) */
export function pieceLabel(piece, ctx) {
  if (piece === "bottom" && ctx.bottomType === "gonna") return "Gonna";
  return PIECE_LABELS[piece] || piece;
}

/**
 * Secondo (idx 0) o terzo (idx 1) colore di un capo multicolore. I colori dentro il capo sono liberi
 * (descrivono un capo reale), ma devono lasciare l'outfit coerente con i capi già fissati.
 */
const ANY_GARMENT = () => cleanGarmentColors(Object.keys(ALL_COLORS));
export function accentOptions(piece, idx, ctx, outfit, locked = []) {
  const dom = outfit[piece];
  if (!dom) return [];
  const prev = accentsOf(ctx, piece).slice(0, idx);
  const fixed = Object.entries(outfit).filter(([p, c]) => c && p !== piece && locked.includes(p) && applies(p, ctx));
  const list = ANY_GARMENT().filter((c) => c !== dom && !prev.includes(c) && !["oro", "argento", "oro_rosa", "perle", "nudo", "nero_velato", "fumo"].includes(c));
  const ok = list.filter((c) => {
    const ctx2 = { ...ctx, multi: { ...(ctx.multi || {}), [piece]: [...prev, c] } };
    if (!fixed.every(([p, oc]) => multiOK(ctx2, piece, dom, p, oc))) return false;
    return outfitOK(ctx2, piece, { ...Object.fromEntries(fixed), [piece]: dom });
  });
  return sortColors(ok);
}
