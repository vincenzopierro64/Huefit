// Suggerimento di outfit dal guardaroba: combina solo capi adatti e tiene gli outfit che rispettano tutto il codice di stile.
import { applies, candidates, compatible, isRequired, ORDER } from "@/engine/outfit";
import { violations, multiOK, shoeTypes, shoeStyleOf, fitOptions, isTailorNeutral, isStatement, lab, group } from "@/engine/style";

export const PALETTES = [
  { key: "any", label: "🎲 Qualsiasi", text: "Nessun vincolo di stile: ti propongo qualsiasi abbinamento che rispetta le regole dei colori.", exLabel: "Per esempio", examples: ["blu_navy", "bianco", "grigio", "cammello", "verde_oliva", "bordeaux", "azzurro", "senape", "rosa_antico", "ruggine"] },
  { key: "classico", label: "🤍 Classico", text: "Solo colori neutri e sobri, sempre eleganti e facili da abbinare. Niente colori accesi.", examples: ["blu_notte", "blu_navy", "nero", "antracite", "grigio", "grigio_chiaro", "bianco", "panna", "beige", "cammello"] },
  { key: "tono", label: "🎚️ Tono su tono", text: "Un solo colore in più sfumature, dal chiaro allo scuro. Qui sotto l'esempio con la famiglia dei blu; vale lo stesso per verdi, marroni, rossi e così via.", exLabel: "Esempio: la famiglia dei blu", examples: ["celeste", "blu_chiaro", "azzurro_polvere", "azzurro", "jeans", "blu", "cobalto", "indaco", "blu_navy", "blu_notte"] },
  { key: "armonioso", label: "🌈 Armonioso", text: "Colori vicini tra loro sulla ruota dei colori, che sfumano l'uno nell'altro senza stacchi forti: per esempio blu con turchese e verde, oppure beige con cammello e marrone.", examples: ["blu", "turchese", "verde_petrolio", "verde_smeraldo", "verde_salvia", "verde_bosco", "beige", "cammello", "tabacco", "marrone"] },
  { key: "contrasto", label: "☯️ A contrasto", text: "Colori opposti sulla ruota dei colori, che si fanno risaltare a vicenda: per esempio blu con ruggine o arancione, viola con giallo, verde con bordeaux.", examples: ["blu_navy", "ruggine", "cobalto", "arancione", "blu", "senape", "viola", "giallo_oro", "verde_bosco", "bordeaux"] },
  { key: "vivace", label: "🔥 Vivace", text: "Almeno un colore pieno e acceso che fa da protagonista, bilanciato dagli altri capi.", examples: ["rosso", "corallo", "arancione", "giallo_oro", "verde_lime", "cobalto", "indaco", "ametista", "rosa", "ciclamino"] },
  { key: "pastello", label: "🍬 Pastello", text: "Tinte chiare, delicate e morbide, adatte soprattutto al giorno e alla bella stagione.", examples: ["rosa_pastello", "rosa_cipria", "pesca", "giallo_pastello", "verde_menta", "celeste", "blu_chiaro", "azzurro_polvere", "lilla", "lavanda"] },
  { key: "terroso", label: "🍂 Terroso", text: "I toni caldi della natura: marroni, cammello, verdi oliva e militare, ruggine e senape.", examples: ["cioccolato", "marrone", "tabacco", "cognac", "cammello", "verde_militare", "verde_oliva", "ruggine", "terracotta", "senape"] },
];
export const TEMPS = [
  { key: "any", label: "🎨 Indifferente", text: "Va bene qualsiasi colore: posso mettere insieme colori caldi e freddi nello stesso outfit.", exLabel: "Per esempio", examples: ["blu_navy", "cammello", "bordeaux", "azzurro", "verde_oliva", "senape", "lavanda", "rosso", "grigio", "bianco"] },
  { key: "caldo", label: "🔆 Caldo", text: "Solo colori caldi, che tendono al rosso, all'arancione e al giallo: danno un'idea accogliente e luminosa. Bianco, grigio e nero vanno bene lo stesso.", examples: ["rosso", "bordeaux", "corallo", "terracotta", "arancione", "ruggine", "cognac", "cammello", "senape", "giallo_oro"] },
  { key: "freddo", label: "❄️ Freddo", text: "Solo colori freddi, che tendono al blu, al verde e al viola: danno un'idea fresca e pulita. Bianco, grigio e nero vanno bene lo stesso.", examples: ["blu_navy", "cobalto", "azzurro", "celeste", "turchese", "verde_smeraldo", "verde_bosco", "verde_salvia", "lavanda", "viola"] },
];
// Occasione, fascia oraria e stagione: spiegazione e colori (stesso riquadro delle tipologie)
export const OCCASIONS = [
  { key: "formale", label: "🎩 Formale", text: "Colori sobri ed eleganti: abito scuro (blu, grigio o nero) e camicia chiara. Niente colori accesi.", exLabel: "Colori adatti", examples: ["blu_notte", "blu_navy", "antracite", "grigio", "nero", "bianco", "celeste", "azzurro", "rosa_cipria", "lavanda"] },
  { key: "semiformale", label: "💼 Business", text: "Più libertà del formale: neutri, toni terra e qualche colore profondo, sempre senza eccessi.", exLabel: "Colori adatti", examples: ["blu_navy", "grigio", "beige", "cammello", "marrone", "verde_oliva", "bordeaux", "verde_petrolio", "celeste", "verde_salvia"] },
  { key: "casual", label: "👕 Casual", text: "Massima libertà: vanno bene anche il denim e i colori accesi, sempre abbinati con le regole giuste.", exLabel: "Colori adatti", examples: ["jeans", "bianco", "verde_militare", "senape", "terracotta", "rosso", "arancione", "cobalto", "rosa", "verde_lime"] },
];
export const TIMESLOTS = [
  { key: "giorno", label: "☀️ Giorno", text: "Di giorno stanno bene anche i colori chiari e luminosi. Nel formale l'abito non è nero: meglio blu o grigio.", exLabel: "Colori adatti", examples: ["bianco", "sabbia", "beige", "grigio_chiaro", "celeste", "azzurro", "blu", "verde_salvia", "rosa_cipria", "cammello"] },
  { key: "sera", label: "🌙 Sera", text: "Di sera si preferiscono colori scuri e profondi. Nel formale l'abito è scuro e scarpe e cintura sono nere.", exLabel: "Colori adatti", examples: ["nero", "blu_notte", "blu_navy", "carbone", "antracite", "grigio_scuro", "bordeaux", "melanzana", "verde_scuro", "cioccolato"] },
  { key: "misto", label: "🌅 Versatile", text: "Per un outfit che va bene dal giorno alla sera: i colori di media intensità sono i più sicuri.", exLabel: "Colori consigliati", examples: ["blu_navy", "blu", "grigio", "grigio_scuro", "tortora", "talpa", "cammello", "marrone", "bordeaux", "verde_petrolio"] },
];
export const SEASONS_SUGGEST = [
  { key: "inverno", label: "❄️ Inverno", text: "Uso solo i capi che nel guardaroba hai segnato per l'inverno. I colori tipici della stagione sono profondi e caldi.", exLabel: "Colori tipici", examples: ["blu_navy", "antracite", "grigio", "bordeaux", "borgogna", "prugna", "verde_bosco", "cioccolato", "marrone", "cammello"] },
  { key: "mezza", label: "🍂 Mezza stagione", text: "Uso solo i capi che hai segnato per primavera e autunno. I colori tipici sono intermedi e terrosi.", exLabel: "Colori tipici", examples: ["jeans", "blu", "tortora", "beige", "cammello", "verde_oliva", "verde_salvia", "senape", "ruggine", "rosa_antico"] },
  { key: "estate", label: "🏖️ Estate", text: "Uso solo i capi che hai segnato per l'estate. I colori tipici sono chiari e freschi.", exLabel: "Colori tipici", examples: ["bianco", "panna", "sabbia", "celeste", "azzurro", "turchese", "verde_menta", "giallo_pastello", "rosa_pastello", "corallo"] },
];
export const SEASON_OF_MONTH = (m) => (m === 11 || m <= 1 ? "inverno" : m >= 5 && m <= 7 ? "estate" : "mezza");

// ── Misure di colore ──
const chroma = (k) => lab(k).C, hue = (k) => lab(k).h, light = (k) => lab(k).L;
const chromatic = (k) => chroma(k) >= 14 && !["bianchi", "grigi"].includes(group(k));
const hueDist = (a, b) => { const d = Math.abs(hue(a) - hue(b)) % 360; return d > 180 ? 360 - d : d; };
const EARTH = new Set(["terra"]);
const isEarth = (k) => EARTH.has(group(k)) || ["verde_oliva", "verde_militare", "ruggine", "terracotta", "senape", "ocra", "cannella", "mattone", "cammello", "cognac", "cuoio", "tabacco"].includes(k);
const warm = (k) => { const h = hue(k); return h < 95 || h > 330; };

/** La palette dell'outfit corrisponde alla tipologia scelta? */
export function matchesPalette(colors, key) {
  const ch = [...new Set(colors.filter(chromatic))];
  switch (key) {
    case "classico": return colors.every((c) => isTailorNeutral(c) || ["bianchi", "grigi"].includes(group(c))) && !colors.some(isStatement);
    case "tono": {
      const g = new Set(ch.map(group));
      return ch.length >= 2 && g.size === 1;
    }
    case "armonioso": return ch.length >= 2 && new Set(ch.map(group)).size >= 2 && ch.every((a) => ch.every((b) => hueDist(a, b) <= 75));
    case "contrasto": return ch.some((a) => ch.some((b) => hueDist(a, b) >= 130));
    case "vivace": return colors.some(isStatement) || ch.filter((c) => chroma(c) >= 45).length >= 2;
    case "pastello": return ch.some((c) => group(c) !== "terra" && light(c) >= 70 && chroma(c) <= 40) && ch.every((c) => chroma(c) <= 45);
    case "terroso": return colors.filter(isEarth).length >= 2 && !ch.some((c) => !isEarth(c) && chroma(c) >= 30);
    default: return true;
  }
}
export function matchesTemp(colors, t) {
  const ch = colors.filter(chromatic);
  if (t === "caldo") return ch.length > 0 && ch.every(warm);
  if (t === "freddo") return ch.length > 0 && ch.every((c) => !warm(c));
  return true;
}

// ── Capi adatti all'occasione ──
function itemCtx(base, it) {
  const c = { ...base };
  if (it.piece === "top") c.topType = it.sub || "shirt";
  if (it.piece === "bottom") c.bottomType = it.sub === "gonna" ? "gonna" : "pants";
  if (it.piece === "shoes") Object.assign(c, { shoeType: it.sub, ...shoeStyleOf(it.sub) });
  return c;
}
function fitsOccasion(it, base) {
  const ctx = itemCtx(base, it);
  if (it.piece === "top" && it.sub === "tshirt" && base.occasion !== "casual") return false;
  if (it.piece === "shoes" && !shoeTypes(base.gender, base.occasion).includes(it.sub)) return false;
  if (["top", "bottom", "jacket"].includes(it.piece) && base.occasion !== "casual" && it.fit === "oversize") return false;
  const pieceKey = it.piece;
  return candidates(pieceKey, ctx).includes(it.colors[0]);
}

const FIT = { top: "topFit", bottom: "bottomFit", jacket: "jacketFit" };

/** Gli outfit che rispettano tutte le regole: { ctx, outfit } oppure null */
function evalOutfit(items, base) {
  const { gender, occasion } = base;
    const has = { top: !!items.top, bottom: !!items.bottom, jacket: !!items.jacket };
    let ctx = { ...base, outfitType: items.dress ? "dress" : "two_piece" };
    for (const it of Object.values(items)) ctx = itemCtx(ctx, it);
    ctx.multi = Object.fromEntries(Object.entries(items).filter(([, it]) => it.colors.length > 1).map(([p, it]) => [p, it.colors.slice(1)]));
    const outfit = Object.fromEntries(Object.entries(items).map(([p, it]) => [p, it.colors[0]]));
    const ps = Object.keys(outfit);
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j];
      if (!compatible(ctx, a, outfit[a], b, outfit[b]) || !multiOK(ctx, a, outfit[a], b, outfit[b])) return null;
    }
    if (violations(ctx, outfit, ORDER, []).length) return null;
    // vestibilità coerenti (proporzioni)
    const fits = Object.fromEntries(Object.entries(FIT).filter(([p]) => items[p]).map(([p, f]) => [f, items[p].fit || "regolare"]));
    for (const [p, f] of Object.entries(FIT)) if (items[p] && !fitOptions(f, fits, occasion, gender, has).includes(fits[f])) return null;
    return { ctx, outfit };
}

/**
 * Restituisce { outfits, reason }. Ogni outfit: { items: {pezzo: capo}, ctx, outfit: {pezzo: colore}, colors }
 * opts: { gender, occasion, timeSlot, season, palette, temp }
 */
export function suggest(wardrobe, opts) {
  const { gender, occasion, timeSlot, season, palette = "any", temp = "any" } = opts;
  const female = gender === "donna";
  const inSeason = wardrobe.filter((it) => !it.unavailable && (it.seasons || []).includes(season) && it.colors?.length);
  const base = { gender, occasion, timeSlot, pantsLength: "long", topSleeves: "long" };
  const pool = (p) => inSeason.filter((it) => it.piece === p && fitsOccasion(it, { ...base, outfitType: p === "dress" ? "dress" : "two_piece" }));
  const P = Object.fromEntries(["top", "bottom", "jacket", "shoes", "dress", "belt", "socks", "tie", "hat", "bag"].map((p) => [p, pool(p)]));

  const shapes = [];
  for (const sh of P.shoes) {
    for (const t of P.top) for (const b of P.bottom) shapes.push({ top: t, bottom: b, shoes: sh });
    if (female) for (const d of P.dress) shapes.push({ dress: d, shoes: sh });
  }
  if (!shapes.length) {
    const miss = [];
    if (!P.top.length && !(female && P.dress.length)) miss.push(female ? "un top o un vestito" : "un top");
    if (!P.bottom.length && !(female && P.dress.length)) miss.push(female ? "un pantalone o una gonna" : "un pantalone");
    if (!P.shoes.length) miss.push("un paio di scarpe");
    return { outfits: [], reason: `Per questa occasione e stagione nel guardaroba manca ${miss.join(", ")} adatto.` };
  }

  const out = [];
  const tryOutfit = (items) => evalOutfit(items, base);

  for (const shape of shapes) {
    const jackets = [...P.jacket, null];
    for (const jk of jackets) {
      const items = { ...shape, ...(jk ? { jacket: jk } : {}) };
      let ctx0 = { ...base, outfitType: items.dress ? "dress" : "two_piece" };
      for (const it of Object.values(items)) ctx0 = itemCtx(ctx0, it);
      if (!jk && isRequired("jacket", ctx0)) continue;
      let ok = tryOutfit(items);
      if (!ok) continue;
      // la tipologia di colori si misura sui capi principali (le scarpe e la cintura di pelle non la definiscono)
      const main = ["top", "bottom", "jacket", "dress"].filter((p) => items[p]).flatMap((p) => items[p].colors);
      if (!matchesPalette(main, palette) || !matchesTemp(main, temp)) continue;
      // accessori: il primo capo del guardaroba che rispetta l'outfit e la tipologia scelta (facoltativi)
      const accOK = (it) => (palette !== "classico" || it.colors.every((c) => isTailorNeutral(c) || ["bianchi", "grigi"].includes(group(c))))
        && (temp === "any" || it.colors.filter(chromatic).every((c) => (temp === "caldo") === warm(c)));
      for (const p of ["belt", "tie", "socks", "bag", "hat"]) {
        if (!applies(p, ok.ctx)) continue;
        for (const it of P[p]) { if (!accOK(it)) continue; const r = tryOutfit({ ...items, [p]: it }); if (r) { items[p] = it; ok = r; break; } }
      }
      const colors = Object.entries(items).filter(([p]) => p !== "socks").flatMap(([, it]) => it.colors);
      out.push({ items, ...ok, colors });
    }
  }
  if (!out.length) return { outfits: [], reason: palette !== "any" || temp !== "any"
    ? "Con questi capi non c'è un outfit corretto in questa tipologia di colori: prova un'altra tipologia o aggiungi capi."
    : "Con i capi di questa stagione non c'è un abbinamento che rispetti le regole per questa occasione: aggiungi qualche neutro (blu navy, grigio, bianco, beige)." };
  // varietà: prima gli outfit che usano capi diversi
  // capi indossati negli ultimi 3 giorni: l'outfit scende in fondo (resta proponibile se non ci sono alternative)
  const now = Date.now();
  const recent = (it) => it.worn && now - Date.parse(it.worn) < 3 * 864e5;
  const score = (o) => -(o.colors.filter(isStatement).length) + (o.items.jacket ? (season === "estate" ? -0.5 : 0.3) : 0) + Object.keys(o.items).length * 0.1
    - ["top", "bottom", "dress", "jacket", "shoes"].filter((p) => o.items[p] && recent(o.items[p])).length * 3;
  out.sort((a, b) => score(b) - score(a));
  // alterna i capi principali: due suggerimenti di fila non hanno lo stesso top (o vestito) e pantalone
  const key = (o) => [o.items.top?.id || o.items.dress?.id, o.items.bottom?.id].join("|");
  const buckets = new Map();
  for (const o of out) { const k = key(o); if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(o); }
  const mixed = [];
  const fresh = [...buckets.values()].filter((b) => score(b[0]) > -3), worn = [...buckets.values()].filter((b) => score(b[0]) <= -3);
  for (const group of [fresh, worn]) { const n = group.reduce((a, b) => a + b.length, 0), start = mixed.length;
    while (mixed.length < start + n) for (const b of group) if (b.length) mixed.push(b.shift()); }
  return { outfits: mixed, reason: null };
}

/** Tra i suggerimenti, quello più simile all'outfit attuale (cambia il minor numero di capi) */
export function closest(outfits, current) {
  if (!outfits.length) return -1;
  const same = (o) => Object.entries(current).filter(([p, it]) => o.items[p]?.id === it.id).length;
  let best = 0;
  outfits.forEach((o, i) => { if (same(o) > same(outfits[best])) best = i; });
  return best;
}

// ── "Cosa mi manca?": il capo nuovo che sblocca più abbinamenti ──
// Colori da consigliare per un acquisto: quelli facili da trovare e da portare, dai più versatili
const BUY = ["blu_navy", "bianco", "grigio", "beige", "nero", "antracite", "grigio_chiaro", "grigio_scuro", "panna", "blu_notte", "blu", "celeste", "azzurro", "jeans",
  "marrone", "marrone_scuro", "cioccolato", "cammello", "cognac", "cuoio", "tabacco", "tortora", "sabbia", "verde_oliva", "verde_militare", "verde_bosco", "bordeaux", "ruggine", "senape", "rosa_cipria", "terracotta"];
const BUY_SHOES = ["bianco", "nero", "marrone", "cognac", "cuoio", "marrone_scuro", "cioccolato", "blu_navy", "beige", "grigio", "tabacco", "bordeaux"];
const buyRank = (piece, c) => { const L = piece === "shoes" ? BUY_SHOES : BUY, i = L.indexOf(c); return i < 0 ? L.length + 10 : i; };
const BUY_TYPES = ["sneakers", "stringate", "mocassini", "stivaletti", "decollete", "ballerine", "sandali"]; // dalle scarpe più versatili
const MAIN_NEEDED = ["top", "bottom", "shoes"];
const ALL_SEASONS = ["inverno", "mezza", "estate"];
const seasonsOf = (it) => (it.seasons?.length ? it.seasons : ALL_SEASONS);
const share = (items) => ALL_SEASONS.some((s) => items.every((it) => seasonsOf(it).includes(s)));

/**
 * Per ogni capo che non hai conta gli abbinamenti nuovi che sblocca con quello che hai già.
 * Un abbinamento = top + parte sotto + scarpe (o vestito + scarpe). Una giacca nuova conta solo gli abbinamenti
 * che oggi nessuna delle tue giacche completa (altrimenti non è un capo che manca).
 * occasion: "formale" | "semiformale" | "casual". Restituisce { now, need, tips: [{ item, count, others, example }] }.
 * È un generatore: ogni yield è l'avanzamento 0..1, così la pagina non si blocca con guardaroba grandi.
 */
export function* gapSteps(wardrobe, { gender, occasion }) {
  const female = gender === "donna";
  const own = wardrobe.filter((it) => it.colors?.length); // anche i capi da lavare: li hai
  const bases = ["giorno", "sera"].map((timeSlot) => ({ gender, occasion, timeSlot, pantsLength: "long", topSleeves: "long" }));
  const fitsAt = (it) => bases.map((b) => fitsOccasion(it, { ...b, outfitType: it.piece === "dress" ? "dress" : "two_piece" }));
  const pool = (p) => own.filter((it) => it.piece === p).map((it) => ({ it, at: fitsAt(it) })).filter((x) => x.at.some(Boolean));
  const P = Object.fromEntries(["top", "bottom", "jacket", "shoes", "dress"].map((p) => [p, pool(p)]));
  // l'abbinamento regge, da solo o con una giacca del guardaroba (nel formale la giacca serve)?
  const works = (parts) => {
    const its = parts.map((x) => x.it);
    if (!share(its)) return false;
    const items = Object.fromEntries(its.map((it) => [it.piece, it]));
    return bases.some((base, bi) => {
      if (!parts.every((x) => x.at[bi])) return false;
      if (items.jacket) return !!evalOutfit(items, base);
      let ctx = { ...base, outfitType: items.dress ? "dress" : "two_piece" };
      for (const it of its) ctx = itemCtx(ctx, it);
      if (!isRequired("jacket", ctx)) return !!evalOutfit(items, base);
      return P.jacket.some((j) => j.at[bi] && share([...its, j.it]) && evalOutfit({ ...items, jacket: j.it }, base));
    });
  };
  const combos = (x) => { // tutte le combinazioni con i capi che hai che contengono x (null: solo i capi che hai)
    const p = x?.it.piece, L = (k) => (p === k ? [x] : P[k]), out = [];
    if (p !== "dress") for (const t of L("top")) for (const b of L("bottom")) for (const s of L("shoes")) out.push(p === "jacket" ? [t, b, s, x] : [t, b, s]);
    if (female && p !== "top" && p !== "bottom") for (const d of L("dress")) for (const s of L("shoes")) out.push(p === "jacket" ? [d, s, x] : [d, s]);
    return out;
  };
  const base = combos(null);
  let now = 0;
  for (let i = 0; i < base.length; i++) { if (works(base[i])) now++; if (i % 40 === 39) yield 0; }

  // abbinamenti che una giacca del guardaroba completa già
  const key = (parts) => parts.filter((x) => x.it.piece !== "jacket").map((x) => x.it.id).join("|");
  const covered = new Set();
  for (let i = 0; i < base.length; i++) { if (P.jacket.some((j) => works([...base[i], j]))) covered.add(key(base[i])); if (i % 40 === 39) yield 0; }

  // candidati: tipi di capo × colori da consigliare, tranne quelli che hai già
  const kinds = [["top", "shirt"], ...(occasion === "casual" ? [["top", "tshirt"]] : []), ["bottom", "pants"], ...(female ? [["bottom", "gonna"], ["dress", undefined]] : []), ["jacket", undefined],
    ...shoeTypes(gender, occasion).map((k) => ["shoes", k])];
  const cands = [];
  for (const [piece, sub] of kinds) for (const c of BUY) {
    if (own.some((it) => it.piece === piece && (it.sub || undefined) === sub && it.colors.length === 1 && it.colors[0] === c)) continue;
    const it = { piece, sub, colors: [c], seasons: sub === "sandali" ? ["estate"] : ALL_SEASONS, fit: "regolare" };
    const at = fitsAt(it);
    if (at.some(Boolean)) cands.push({ it, at });
  }
  const scored = [];
  for (let i = 0; i < cands.length; i++) {
    const x = cands[i], ok = [];
    let n = 0;
    for (const c of combos(x)) { if (!(x.it.piece === "jacket" && covered.has(key(c))) && works(c)) ok.push(c); if (++n % 40 === 0) yield i / cands.length; }
    if (ok.length) scored.push({ x, ok });
    yield (i + 1) / cands.length;
  }
  // conta quanti abbinamenti sblocca; a risultato simile vince il colore più facile da trovare e da portare
  const rank = (s) => s.ok.length * (1 - 0.012 * buyRank(s.x.it.piece, s.x.it.colors[0]) - (s.x.it.piece === "shoes" ? 0.03 * BUY_TYPES.indexOf(s.x.it.sub) : 0));
  scored.sort((a, b) => rank(b) - rank(a));
  // un consiglio per tipo di capo (le scarpe una volta sola), con gli altri colori che rendono quasi uguale
  const tips = [], seen = new Set();
  for (const s of scored) {
    const { piece, sub, colors } = s.x.it, k = piece === "shoes" ? "shoes" : `${piece}:${sub || ""}`;
    if (seen.has(k)) continue;
    seen.add(k);
    const others = scored.filter((o) => o !== s && o.x.it.piece === piece && o.x.it.sub === sub && o.ok.length >= s.ok.length * 0.8).slice(0, 3).map((o) => o.x.it.colors[0]);
    tips.push({ item: s.x.it, count: s.ok.length, others, example: s.ok[0].map((e) => e.it).filter((it) => it !== s.x.it), color: colors[0] });
    if (tips.length === 5) break;
  }
  const need = MAIN_NEEDED.filter((p) => !P[p].length && !(female && p !== "shoes" && P.dress.length));
  return { now, need, tips };
}
