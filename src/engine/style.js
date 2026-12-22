// ─────────────────────────────────────────────────────────────
// CODICE DI STILE
// Le regole classiche della sartoria italiana e inglese, scritte una per una.
// Ogni colore ha attributi misurati (chiarezza L*, saturazione C*, tinta)
// e un "gruppo" cromatico. Le regole lavorano su questi attributi, così
// valgono per ogni colore della palette, presente e futuro.
//
// Due tipi di regole:
//  • pairRules: tra due capi (es. scarpe ↔ pantalone). Simmetriche.
//  • outfitRules: sull'outfit nel suo insieme (es. quanti colori d'accento).
//    Vengono valutate "per priorità": un capo deve rispettarle rispetto ai
//    capi più importanti già decisi; quelli meno importanti si adeguano.
// ─────────────────────────────────────────────────────────────
import { ALL_COLORS, colorsGoTogether } from "@/components/colorEngine";

// ── Attributi misurati del colore (CIE L*a*b*) ──
const LAB = {};
export function lab(k) {
  if (LAB[k]) return LAB[k];
  const hex = ALL_COLORS[k]?.hex;
  if (!hex) return (LAB[k] = { L: 50, C: 0, h: 0 });
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const X = (c[0] * 0.4124 + c[1] * 0.3576 + c[2] * 0.1805) / 0.95047;
  const Y = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  const Z = (c[0] * 0.0193 + c[1] * 0.1192 + c[2] * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const L = 116 * f(Y) - 16, a = 500 * (f(X) - f(Y)), b = 200 * (f(Y) - f(Z));
  return (LAB[k] = { L, C: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 });
}
export const L = (k) => lab(k).L;
const C = (k) => lab(k).C;

// ── Gruppi cromatici ──
const GROUPS = {
  bianchi: ["bianco", "avorio", "panna", "crema", "champagne", "perla", "cipria", "perle"],
  grigi: ["nero", "grigio_scuro", "antracite", "carbone", "grigio", "grigio_chiaro", "fumo", "nero_velato", "argento"],
  terra: ["beige", "sabbia", "tortora", "talpa", "cammello", "corda", "sabbia_scura", "marrone", "marrone_scuro", "cuoio", "cognac", "tabacco", "cioccolato", "nudo"],
  blu: ["blu_navy", "blu_notte", "blu", "azzurro", "celeste", "blu_chiaro", "jeans", "indaco", "cobalto", "azzurro_polvere", "turchese", "acquamarina"],
  verdi: ["verde_scuro", "verde_bosco", "verde_oliva", "verde_salvia", "verde_militare", "verde_petrolio", "verde_menta", "verde_lime", "verde_smeraldo"],
  rossi: ["rosso", "bordeaux", "borgogna", "mattone", "carminio", "corallo"],
  rosa: ["rosa_cipria", "rosa_antico", "rosa", "rosa_pastello", "ciclamino", "salmone", "oro_rosa"],
  viola: ["viola", "melanzana", "lavanda", "prugna", "lilla", "ametista"],
  caldi: ["senape", "ocra", "arancione", "giallo_oro", "giallo_pastello", "miele", "ruggine", "terracotta", "cannella", "pesca", "oro"],
};
const GROUP_OF = {};
for (const [g, list] of Object.entries(GROUPS)) for (const k of list) GROUP_OF[k] = g;
export const group = (k) => GROUP_OF[k] || "altro";
const sameGroup = (a, b) => group(a) === group(b);

// Neutri di sartoria: bianchi, grigi, terra, blu "da guardaroba" e verdi militari.
// Non contano come colori d'accento.
const TAILOR_NEUTRAL = new Set([
  ...GROUPS.bianchi, ...GROUPS.grigi, ...GROUPS.terra,
  "blu_navy", "blu_notte", "jeans", "celeste", "azzurro", "blu_chiaro", "azzurro_polvere",
  "verde_oliva", "verde_militare",
]);
export const isTailorNeutral = (k) => TAILOR_NEUTRAL.has(k);
const PASTEL_SHIRTS = new Set(["celeste", "azzurro", "azzurro_polvere", "blu_chiaro", "rosa_cipria", "rosa_pastello", "lavanda", "lilla", "giallo_pastello"]);
/** Colore "protagonista": molto saturo e non scuro (rosso, cobalto, lime…) */
export const isStatement = (k) => !TAILOR_NEUTRAL.has(k) && C(k) >= 55 && L(k) >= 30;
const isBrownLeather = (k) => ["marrone_scuro", "marrone", "cuoio", "cognac", "tabacco", "cioccolato", "cammello"].includes(k);
const isWarmLight = (k) => ["beige", "sabbia", "cammello", "corda", "sabbia_scura", "tortora", "talpa", "marrone", "marrone_scuro", "tabacco", "cioccolato", "cognac", "cuoio", "verde_oliva", "verde_militare", "senape", "ocra", "ruggine", "terracotta", "cannella"].includes(k);
const LIGHT_SOCKS = ["bianco", "panna", "grigio_chiaro"];

// ── Il regolamento (testi mostrati anche nell'app) ──
export const RULES = {
  abito: { title: "L'abito è un completo", text: "Nel formale giacca e pantalone sono dello stesso tessuto e colore: un abito intero, mai uno spezzato." },
  abitoGiorno: { title: "Il nero è da sera", text: "L'abito nero è un capo da sera; di giorno si preferiscono blu e grigi. Gli abiti chiari (grigio perla, beige) sono solo da giorno." },
  abitoSera: { title: "Di sera l'abito è scuro", text: "Dopo il tramonto l'abito formale è scuro: blu notte, antracite, grigio scuro o nero." },
  spezzato: { title: "Spezzato deciso, mai quasi uguale", text: "Giacca e pantalone di colore diverso devono staccare nettamente: due toni simili sembrano un abito spaiato." },
  strati: { title: "Dall'interno verso l'esterno, dal chiaro allo scuro", text: "La camicia è più chiara della giacca: è la regola base della stratificazione." },
  cravatta: { title: "Cravatta più scura della camicia", text: "La cravatta stacca dalla camicia ed è più scura; mai nera (è da lutto) e mai dello stesso colore della giacca." },
  scarpeScure: { title: "Scarpe più scure del pantalone", text: "Nel formale le scarpe non sono mai più chiare del pantalone: ancorano la figura." },
  neroTerra: { title: "Niente scarpe nere con i toni terra", text: "Con pantaloni beige, cammello, marroni o verde oliva le scarpe sono marroni, non nere." },
  noBrownAfterSix: { title: "Niente marrone dopo le sei", text: "Nel formale da sera le scarpe sono nere." },
  neroNero: { title: "Col nero, scarpe nere", text: "Giacca o pantalone neri vogliono scarpe nere: il marrone accanto al nero spegne entrambi." },
  pelle: { title: "Cintura e scarpe dalla stessa pelle", text: "Nel formale cintura e scarpe hanno lo stesso colore; nel business casual restano nella stessa famiglia (marroni con marroni, neri con neri). Anche nel casual mai una cintura marrone con scarpe nere, o nera con scarpe marroni." },
  calze: { title: "Le calze continuano il pantalone", text: "Le calze sono del colore del pantalone (o un tono più scuro) oppure delle scarpe: allungano la gamba senza interruzioni." },
  calzeCorte: { title: "Con il pantalone corto, calza bassa", text: "Con bermuda e pantaloni corti la calza è bassa: bianca o grigio chiaro sportiva, oppure in tinta con la scarpa. Mai calze scure a vista." },
  quasiUguale: { title: "Contrasto o tono su tono, mai quasi uguale", text: "Due capi vicini della stessa famiglia o sono identici (tono su tono voluto) o staccano bene in chiarezza." },
  accenti: { title: "Pochi colori d'accento", text: "I neutri (bianchi, grigi, blu navy, denim, beige e marroni) fanno da base; i colori d'accento sono al massimo 2 nel formale e nel business casual, 3 nel casual." },
  protagonista: { title: "Un solo colore protagonista", text: "Un solo colore molto acceso per outfit: gli altri capi lo sostengono. Può ripetersi (es. maglia e scarpe), ma non competere con un secondo." },
  borsa: { title: "Borsa coordinata alle scarpe", text: "Nel formale la borsa è dello stesso colore delle scarpe o un neutro scuro; nel business casual della stessa famiglia." },
  collant: { title: "Collant: velati e in armonia", text: "Collant nudo sempre; nero velato solo con scarpe scure; coprenti colorati solo in tinta con scarpe o gonna." },
  metalli: { title: "Metalli e temperatura", text: "Oro con palette calde, argento con palette fredde." },
  armonia: { title: "Armonia cromatica", text: "Gli abbinamenti partono da coppie collaudate della consulenza d'immagine (complementari morbidi, analoghi, neutri)." },
};

// ─────────────────────────────────────────────────────────────
// Fascia oraria e formalità: quali colori ha senso proporre per un capo
// ─────────────────────────────────────────────────────────────
export function timeAllows(piece, k, ctx) {
  const o = ctx.occasion, t = ctx.timeSlot;
  if (!t || t === "misto") return true;
  const suit = piece === "jacket" || piece === "bottom";
  if (o === "formale") {
    if (suit && t === "sera") return L(k) <= 40;
    if (suit && t === "giorno") return !["nero", "carbone"].includes(k);
    if (piece === "shoes" && t === "sera") return k === "nero";
    if (piece === "belt" && t === "sera") return k === "nero";
  }
  if (o === "semiformale" && suit && t === "sera") return L(k) <= 88; // niente lino bianco la sera
  return true;
}
/** Di sera i colori più scuri vengono proposti per primi */
// Ordine della palette: per famiglie, come le presenterebbe un sarto (prima i neutri,
// poi blu, terra, verdi e infine i colori d'accento), ognuna dal più scuro al più chiaro.
const FAMILY_ORDER = { grigi: 0, bianchi: 0, blu: 1, terra: 2, verdi: 3, rossi: 4, rosa: 5, viola: 6, caldi: 7, altro: 8 };
export function sortColors(list) {
  return [...list].sort((a, b) => (FAMILY_ORDER[group(a)] - FAMILY_ORDER[group(b)]) || (L(a) - L(b)));
}
export function sortForTime(list) {
  return sortColors(list);
}

// ─────────────────────────────────────────────────────────────
// Regole tra due capi (simmetriche). Restituiscono true se rispettate.
// ─────────────────────────────────────────────────────────────
const has = (a, b, x, y) => (a === x && b === y) || (a === y && b === x);

export function pairOK(ctx, a, ca, b, cb) {
  const o = ctx.occasion;
  const female = ctx.gender === "donna";
  // Nel formale maschile giacca e pantalone sono lo stesso abito: ciò che vale
  // per il pantalone vale per la giacca (e viceversa), anche prima di sceglierli.
  if (o === "formale" && !female && (a === "jacket" || b === "jacket") && a !== "bottom" && b !== "bottom") {
    const other = a === "jacket" ? b : a, oc = a === "jacket" ? cb : ca, j = a === "jacket" ? ca : cb;
    if (["top", "shoes", "socks"].includes(other) && !pairOK(ctx, other, oc, "bottom", j)) return false;
  }
  const v = (p) => (p === a ? ca : cb);

  // Giacca ↔ pantalone
  if (has(a, b, "jacket", "bottom")) {
    const j = v("jacket"), p = v("bottom");
    if (o === "formale" && !female) return j === p;                               // abito
    if (j === p) return true;
    if (sameGroup(j, p) && Math.abs(L(j) - L(p)) < 12) return false;               // abito spaiato
    if (o !== "casual" && ((j === "nero" && isWarmLight(p)) || (p === "nero" && isWarmLight(j)))) return false; // nero e toni terra chiedono scarpe opposte
    return true;
  }
  // Camicia ↔ giacca: dal chiaro allo scuro
  if (has(a, b, "top", "jacket")) {
    const t = v("top"), j = v("jacket");
    // camicia chiara (celeste, rosa, lavanda…) sotto qualsiasi giacca di un altro colore: il classico (es. giacca grigia o beige e camicia celeste)
    const lightShirt = L(t) >= 62 && !sameGroup(t, j);
    if (o === "formale") return L(t) >= L(j) + 12 || lightShirt;
    // maglia scura sotto giacca scura di un'altra famiglia (es. dolcevita bordeaux sotto blazer blu navy, nero sotto antracite)
    const darkKnit = !sameGroup(t, j) && colorsGoTogether(t, j) && !((t === "nero" || j === "nero") && (["blu", "terra"].includes(group(t)) || ["blu", "terra"].includes(group(j))));
    if (o === "semiformale") return L(t) >= L(j) + 12 || lightShirt || darkKnit || L(j) >= L(t) + 25 || (ctx.timeSlot === "sera" && L(t) < 35 && L(j) < 35 && t !== j);
    return t === j ? isTailorNeutral(t) : Math.abs(L(t) - L(j)) >= 10 || !sameGroup(t, j);
  }
  // Camicia ↔ pantalone: mai "quasi uguale"
  if (has(a, b, "top", "bottom")) {
    const t = v("top"), p = v("bottom");
    if (t !== p && sameGroup(t, p) && Math.abs(L(t) - L(p)) < 8) return false;
    if (o !== "casual" && t === p) return false;                                    // tono su tono totale solo nel casual
    if (o !== "casual") {                                                             // regole classiche del business
      const BROWNS = ["marrone", "marrone_scuro", "cioccolato", "tabacco", "cognac", "cuoio"];
      if ((t === "nero" && BROWNS.includes(p)) || (p === "nero" && BROWNS.includes(t))) return false; // nero e marrone
      if ((t === "nero" && ["blu_navy", "blu_notte"].includes(p)) || (p === "nero" && ["blu_navy", "blu_notte"].includes(t))) return false; // nero e blu notte "sembrano sbagliati"
    }
    // la camicia è più chiara dell'abito; le camicie pastello (celeste, rosa, lavanda) stanno anche
    // con l'abito grigio chiaro o beige
    if (o === "formale" && !female && L(t) < L(p) + 12 && !(PASTEL_SHIRTS.has(t) && L(t) > 62)) return false;
    return true;
  }
  // Cravatta
  if (has(a, b, "tie", "top")) {
    const t = v("tie"), s = v("top");
    return t !== "nero" && t !== s && L(t) <= L(s) - 15;
  }
  if (has(a, b, "tie", "jacket")) return v("tie") !== v("jacket");
  // Scarpe ↔ pantalone
  if (has(a, b, "shoes", "bottom")) {
    const s = v("shoes"), p = v("bottom");
    if (o === "formale" && L(s) > L(p) + 20) return false;
    if (o === "semiformale" && L(s) > L(p) + 30 && !(isBrownLeather(s) && ["blu", "grigi"].includes(group(p)))) return false; // cognac col blu e col grigio: classico
    if (o !== "casual" && s === "nero" && isWarmLight(p)) return false;
    if (o !== "casual" && p === "nero" && isBrownLeather(s)) return false;        // col nero, scarpe nere
    if (s === "nero" && ["marrone", "marrone_scuro", "cioccolato", "tabacco", "cognac", "cuoio"].includes(p)) return false; // anche nel casual: mai scarpe nere col pantalone marrone
    return true;
  }
  if (has(a, b, "shoes", "jacket")) {
    const s = v("shoes"), j = v("jacket");
    if (o !== "casual" && s === "nero" && isWarmLight(j)) return false;
    if (o !== "casual" && j === "nero" && isBrownLeather(s)) return false;
    return true;
  }
  // Cintura ↔ scarpe: la regola della pelle
  if (has(a, b, "belt", "shoes")) {
    const be = v("belt"), sh = v("shoes");
    if (o === "formale") return be === sh;
    if (o === "semiformale") return be === sh || (isBrownLeather(be) && isBrownLeather(sh)) || (L(be) < 32 && L(sh) < 32 && !isBrownLeather(be) && !isBrownLeather(sh));
    // anche nel casual: mai pelle marrone con scarpe nere, né cintura nera con scarpe marroni
    if ((isBrownLeather(be) && sh === "nero") || (be === "nero" && isBrownLeather(sh))) return false;
    return true;
  }
  // Borsa ↔ scarpe
  if (has(a, b, "bag", "shoes")) {
    const bg = v("bag"), sh = v("shoes");
    const NUDE = ["cipria", "beige", "sabbia", "nudo"];
    if (o === "formale") return bg === sh || ["oro", "argento"].includes(bg) || NUDE.includes(bg) || (isTailorNeutral(bg) && L(bg) < 35 && L(sh) < 35);
    // nel business una borsa d'accento (bordeaux, rosa antico, cognac…) sta con scarpe neutre
    if (o === "semiformale") return bg === sh || sameGroup(bg, sh) || NUDE.includes(bg) || (isTailorNeutral(bg) && isTailorNeutral(sh)) || ((isTailorNeutral(sh) || isTailorNeutral(bg)) && colorsGoTogether(bg, sh));
    return true;
  }
  // Collant
  if (a === "collant" || b === "collant") {
    const co = v("collant"), other = a === "collant" ? b : a, oc = v(other);
    if (co === "nudo") return true;
    if (other === "shoes") {
      if (co === "nero_velato" || co === "fumo") return L(oc) < 40;
      return co === oc;
    }
    if (other === "dress" || other === "bottom") {
      if (co === "nero_velato" || co === "fumo") return L(oc) < 80;
      return true;
    }
    return true;
  }
  return true;
}

// ─────────────────────────────────────────────────────────────
// Regole sull'outfit intero. `view` contiene solo i capi più importanti
// di `piece` (e quelli di partenza) più `piece` stesso.
// ─────────────────────────────────────────────────────────────
export function outfitOK(ctx, piece, view) {
  const o = ctx.occasion;
  // Calze: continuano il pantalone o la scarpa
  if (piece === "socks" && view.socks) {
    const s = view.socks, p = view.bottom, sh = view.shoes;
    if (ctx.pantsLength === "short") return LIGHT_SOCKS.includes(s) || (sh && (s === sh || sameGroup(s, sh)));
    const okBottom = p && (s === p || (sameGroup(s, p) && L(s) <= L(p) + (o === "casual" ? 25 : 2)));
    const okShoes = sh && (s === sh || (o !== "formale" && sameGroup(s, sh) && L(s) <= L(sh) + 15));
    if (okBottom || okShoes) return true;
    if (o === "formale") return false;
    if (view.top && s === view.top && !isTailorNeutral(s)) return true;        // calza d'accento che riprende la camicia
    if (o === "casual" && LIGHT_SOCKS.includes(s) && sh && L(sh) >= 70) return true; // sneaker chiare
    return false;
  }
  // Colori d'accento (contano anche il secondo e il terzo colore dei capi multicolore)
  const items = Object.entries(view).filter(([p, c]) => c && !["jewels", "collant"].includes(p));
  const counted = items.flatMap(([p, c]) => [c, ...accentsOf(ctx, p)]);
  const accents = new Set(counted.filter((c) => !isTailorNeutral(c) && ALL_COLORS[c]?.category !== "metal").map(group));
  if (accents.size > (o === "casual" ? 3 : 2)) return false;
  // Un solo protagonista: un colore acceso, oppure un capo multicolore (gli altri capi possono solo riprenderne un colore)
  const multiStars = items.filter(([p]) => accentsOf(ctx, p).length).map(([p, c]) => [c, ...accentsOf(ctx, p)].filter(isStatement)).filter((l) => l.length);
  const singleStars = new Set(items.filter(([p]) => !accentsOf(ctx, p).length).map(([, c]) => c).filter(isStatement));
  if (multiStars.length > 1) return false;
  if (multiStars.length === 1) return [...singleStars].every((c) => multiStars[0].includes(c));
  return singleStars.size <= 1;
}

// ─────────────────────────────────────────────────────────────
// Capi multicolore (bicolore / tricolore). ctx.multi = { pezzo: [secondo, terzo] };
// il colore del pezzo nell'outfit è il dominante (regola 60-30-10).
// ─────────────────────────────────────────────────────────────
export const accentsOf = (ctx, p) => (ctx?.multi?.[p] || []).filter(Boolean);
const EXEMPT = new Set(["jewels", "collant"]);
const isMetal = (k) => ALL_COLORS[k]?.category === "metal";
/** Un colore secondario di un capo sta bene con un colore di un altro capo? */
export function accentPairOK(a, b) {
  return !a || !b || a === b || isTailorNeutral(a) || isTailorNeutral(b) || isMetal(a) || isMetal(b) || colorsGoTogether(a, b);
}
/** Il colore c del pezzo `piece` rispetta i capi multicolore dell'altro pezzo (e viceversa)? */
export function multiOK(ctx, piece, c, other, oc) {
  if (!c || !oc || piece === other || EXEMPT.has(piece) || EXEMPT.has(other)) return true;
  const mine = accentsOf(ctx, piece), theirs = accentsOf(ctx, other);
  if (!mine.length && !theirs.length) return true;
  const A = [c, ...mine], B = [oc, ...theirs];
  for (const x of A) for (const y of B) if ((x !== c || y !== oc) && !accentPairOK(x, y)) return false;
  // Capo tricolore = protagonista: gli altri capi restano neutri o ne riprendono un colore
  if (theirs.length >= 2 && !isTailorNeutral(c) && !isMetal(c) && !B.includes(c)) return false;
  if (mine.length >= 2 && !isTailorNeutral(oc) && !isMetal(oc) && !A.includes(oc)) return false;
  return true;
}

/** Violazioni di un outfit completo (usato dai test e dalla spiegazione) */
export function violations(ctx, outfit, priorityOrder, locked = []) {
  const out = [];
  const pieces = Object.entries(outfit).filter(([, c]) => c);
  for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) {
    const [a, ca] = pieces[i], [b, cb] = pieces[j];
    if (!pairOK(ctx, a, ca, b, cb)) out.push(`${a}=${ca} ↔ ${b}=${cb}`);
    if (!multiOK(ctx, a, ca, b, cb)) out.push(`multicolore ${a}=${ca} ↔ ${b}=${cb}`);
  }
  for (const [p] of pieces) {
    const idx = priorityOrder.indexOf(p);
    const view = Object.fromEntries(pieces.filter(([q]) => locked.includes(q) || priorityOrder.indexOf(q) <= idx));
    if (!outfitOK(ctx, p, view)) out.push(`insieme fino a ${p}`);
  }
  for (const [p, c] of pieces) if (!timeAllows(p, c, ctx)) out.push(`fascia oraria ${p}=${c}`);
  return out;
}

/** Le regole che questo outfit applica (per la sezione "Perché funziona") */
export function appliedRules(ctx, outfit, opts = {}) {
  const o = ctx.occasion, female = ctx.gender === "donna", ids = [];
  const { top, bottom, jacket, shoes, belt, socks, tie, bag, collant, jewels } = outfit;
  if (jacket && bottom && o === "formale" && !female) ids.push("abito");
  else if (jacket && bottom && jacket !== bottom) ids.push("spezzato");
  if (o === "formale" && jacket && ctx.timeSlot === "sera") ids.push("abitoSera");
  if (o === "formale" && jacket && ctx.timeSlot === "giorno") ids.push("abitoGiorno");
  if (top && jacket) ids.push("strati");
  if (tie) ids.push("cravatta");
  if (shoes && bottom && o === "formale") ids.push("scarpeScure");
  if (shoes && bottom && o !== "casual" && isWarmLight(bottom)) ids.push("neroTerra");
  if (o === "formale" && ctx.timeSlot === "sera" && shoes) ids.push("noBrownAfterSix");
  if (o !== "casual" && shoes === "nero" && (jacket === "nero" || bottom === "nero")) ids.push("neroNero");
  if (belt && shoes) ids.push("pelle");
  if (socks) ids.push(opts.pantsLength === "short" || ctx.pantsLength === "short" ? "calzeCorte" : "calze");
  if (bag && o !== "casual") ids.push("borsa");
  if (collant) ids.push("collant");
  if (jewels) ids.push("metalli");
  const counted = Object.entries(outfit).filter(([p, c]) => c && !["jewels", "collant"].includes(p)).map(([, c]) => c);
  if (counted.some((c) => !isTailorNeutral(c))) ids.push("accenti");
  if (counted.some(isStatement)) ids.push("protagonista");
  ids.push("armonia");
  // con la T-shirt i testi parlano di maglietta, non di camicia
  const tee = ctx.topType === "tshirt";
  const name = (t) => (tee ? t.replace(/La camicia/g, "La maglietta").replace(/camicia/g, "maglietta") : t);
  return ids.map((id) => ({ id, title: name(RULES[id].title), text: name(RULES[id].text) }));
}

// ─────────────────────────────────────────────────────────────
// VESTIBILITÀ E PROPORZIONI
// topFit / bottomFit / jacketFit ∈ "aderente" | "regolare" | "oversize"
// ─────────────────────────────────────────────────────────────
export const FITS = ["aderente", "regolare", "oversize"];
const VOL = { aderente: 0, regolare: 1, oversize: 2 };
export const FIT_FIELDS = ["topFit", "bottomFit", "jacketFit"];

/** Vestibilità ammesse per un capo, dato il resto. `has` dice quali capi ci sono. */
export function fitOptions(field, fits, occasion, gender, has = {}) {
  const female = gender === "donna";
  return FITS.filter((v) => {
    const f = { ...fits, [field]: v };
    // Formale e business casual: niente oversize
    if (occasion !== "casual" && v === "oversize") return false;
    // Formale: maglia e pantalone non entrambi aderenti; l'abito maschile ha una sola vestibilità
    if (occasion === "formale") {
      if (has.top && has.bottom && f.topFit === "aderente" && f.bottomFit === "aderente") return false;
      if (!female && has.jacket && has.bottom && f.jacketFit !== f.bottomFit) return false;
    }
    // La giacca non è mai più stretta di quello che copre
    // (una camicia regolare sta bene sotto una giacca slim; una maglia oversize no)
    if (has.jacket && has.top && f.topFit === "oversize" && f.jacketFit !== "oversize") return false;
    return true;
  });
}

/** Sistema le vestibilità: quella appena scelta resta, le altre si adeguano. */
export function fixFits(fits, occasion, gender, has = {}, keep = null) {
  const out = { topFit: "regolare", bottomFit: "regolare", jacketFit: "regolare", ...fits };
  const order = keep ? [keep, ...FIT_FIELDS.filter((f) => f !== keep)] : FIT_FIELDS;
  for (let pass = 0; pass < 3; pass++) {
    for (const field of order) {
      if (pass === 0 && field === keep) continue;
      const ok = fitOptions(field, out, occasion, gender, has);
      if (!ok.includes(out[field])) {
        // la più vicina in volume a quella attuale
        out[field] = [...ok].sort((a, b) => Math.abs(VOL[a] - VOL[out[field]]) - Math.abs(VOL[b] - VOL[out[field]]))[0] || "regolare";
      }
    }
  }
  return out;
}

/** Spiegazione delle proporzioni scelte */
export function fitRule(fits, occasion, has = {}) {
  const t = has.top ? fits.topFit : null, b = has.bottom ? fits.bottomFit : null;
  let text;
  if (t === "oversize" && b === "oversize") text = "Volume su volume: un look streetwear voluto, ammesso solo nel casual.";
  else if (t === "oversize" || b === "oversize") text = "Un solo volume protagonista: il capo ampio è bilanciato da uno più asciutto, così la figura resta proporzionata.";
  else if (t === "aderente" && b === "aderente") text = "Linea asciutta dalla testa ai piedi: pulita e moderna, adatta al casual e al business casual.";
  else if (occasion === "formale") text = "Nel formale la vestibilità è regolare o slim: l'abito deve cadere bene, senza fasciare né abbondare.";
  else text = "Vestibilità equilibrate: nessun capo prevale sull'altro.";
  if (has.jacket && fits.jacketFit === "oversize") text += " La giacca ampia contiene comodamente ciò che copre.";
  return { id: "proporzioni", title: "La regola delle proporzioni", text };
}

// ─────────────────────────────────────────────────────────────
// TIPO DI SCARPE
// ─────────────────────────────────────────────────────────────
export const SHOE_LABELS = {
  stringate: "👞 Stringate", mocassini: "🥿 Mocassini", sneakers: "👟 Sneakers", stivaletti: "🥾 Stivaletti",
  sandali: "🩴 Sandali", decollete: "👠 Décolleté", ballerine: "🩰 Ballerine",
};
/** Tipi ammessi per occasione (il primo è quello proposto di default) */
export function shoeTypes(gender, occasion) {
  if (gender === "donna") return {
    formale: ["decollete", "sandali"],
    semiformale: ["decollete", "ballerine", "mocassini", "stivaletti"],
  }[occasion] || ["sneakers", "ballerine", "decollete", "mocassini", "stivaletti", "sandali"];
  return {
    formale: ["stringate"],
    semiformale: ["stringate", "mocassini", "stivaletti"],
  }[occasion] || ["sneakers", "stringate", "mocassini", "stivaletti", "sandali"];
}
/** Opzioni "tecniche" derivate dal tipo (usate dall'avatar e dal motore) */
export function shoeStyleOf(type) {
  return {
    shoesStyle: type === "sandali" ? "open" : "closed",
    heelType: type === "decollete" ? "heels" : "flat",
  };
}
// Stringate, mocassini e stivaletti esistono in pelle o scamosciato: niente colori "da tela"
const LEATHER_COLORS = new Set(["nero", "marrone_scuro", "marrone", "cognac", "cuoio", "tabacco", "cioccolato", "bordeaux", "borgogna",
  "blu_navy", "blu_notte", "beige", "grigio", "grigio_scuro", "antracite", "tortora", "cammello", "verde_oliva", "verde_militare", "sabbia", "talpa", "verde_scuro", "prugna"]);
export function shoeColorAllowed(type, k) {
  if (["stringate", "mocassini", "stivaletti"].includes(type)) return LEATHER_COLORS.has(k);
  return true;
}

/** Perché una vestibilità non è disponibile (null se lo è) */
export function fitReason(field, v, fits, occasion, gender, has = {}) {
  if (fitOptions(field, fits, occasion, gender, has).includes(v)) return null;
  const f = { ...fits, [field]: v };
  const female = gender === "donna";
  if (occasion !== "casual" && v === "oversize") return occasion === "formale" ? "Nel formale niente oversize" : "Nel business casual niente oversize";
  if (occasion === "formale" && has.top && has.bottom && f.topFit === "aderente" && f.bottomFit === "aderente")
    return field === "topFit" ? "Il pantalone è già aderente: nel formale non entrambi" : "La camicia è già aderente: nel formale non entrambi";
  if (occasion === "formale" && !female && has.jacket && has.bottom && f.jacketFit !== f.bottomFit)
    return field === "jacketFit" ? "La giacca dell'abito segue il pantalone" : "Il pantalone dell'abito segue la giacca";
  if (has.jacket && has.top && f.topFit === "oversize" && f.jacketFit !== "oversize")
    return field === "topFit" ? "Prima rendi oversize la giacca" : "Sopra una maglia oversize serve una giacca oversize";
  return "Non coerente con gli altri capi";
}
