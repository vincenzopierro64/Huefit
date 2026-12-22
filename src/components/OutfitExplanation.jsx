import { useState } from "react";
import { ALL_COLORS, autumnPair, autumnDark } from "@/components/colorEngine";
import { LANG } from "@/i18n";
import { EXPLAIN } from "../../i18n/explain.js";
import { Ico } from "@/components/Ico";

// ─────────────────────────────────────────────────────────────
// "Perché funziona questo outfit": testo generato con concordanza
// di genere e numero (es. "scarpe nere", "camicia bianca", "calzini grigi").
// ─────────────────────────────────────────────────────────────

const cat = (k) => ALL_COLORS[k]?.category || "";
const isNeutral = (k) => cat(k).startsWith("neutral");
const isBrown = (k) => cat(k) === "brown" || cat(k) === "earth";
const isWarm = (k) => ["warm", "earth", "red", "brown"].includes(cat(k));
const isCool = (k) => ["blue", "green", "purple"].includes(cat(k));

// Aggettivi variabili (forma base maschile singolare -> [f, mp, fp])
const VARIABLE = {
  bianco: ["bianca", "bianchi", "bianche"],
  nero: ["nera", "neri", "nere"],
  grigio: ["grigia", "grigi", "grigie"],
  rosso: ["rossa", "rossi", "rosse"],
  azzurro: ["azzurra", "azzurri", "azzurre"],
  celeste: ["celeste", "celesti", "celesti"],
  verde: ["verde", "verdi", "verdi"],
  marrone: ["marrone", "marroni", "marroni"],
  arancione: ["arancione", "arancioni", "arancioni"],
};

/** Nome del colore concordato. form: "m" | "f" | "mp" | "fp" */
export function colorAdj(key, form = "m") {
  const label = ALL_COLORS[key]?.label;
  if (!label) return key || "";
  const low = label.toLowerCase();
  // I colori composti (es. "grigio scuro", "blu navy") restano invariabili
  if (low.includes(" ")) return low;
  const v = VARIABLE[low];
  if (!v || form === "m") return low;
  return { f: v[0], mp: v[1], fp: v[2] }[form];
}

function colorPair(c, form) {
  if (!c?.primary) return "";
  if (c.secondary && c.third) return `${colorAdj(c.primary, form)}, ${colorAdj(c.secondary, form)} e ${colorAdj(c.third, form)}`;
  return c.secondary
    ? `${colorAdj(c.primary, form)} e ${colorAdj(c.secondary, form)}`
    : colorAdj(c.primary, form);
}

// Nome, genere e articoli dei capi
function garmentInfo(g, { topType, bottomIsSkirt }) {
  const table = {
    top: topType === "tshirt"
      ? { name: "maglietta", form: "f", art: "la", prep: "alla" }
      : { name: "camicia", form: "f", art: "la", prep: "alla" },
    pants: bottomIsSkirt
      ? { name: "gonna", form: "f", art: "la", prep: "alla" }
      : { name: "pantalone", form: "m", art: "il", prep: "al" },
    shoes: { name: "scarpe", form: "fp", art: "le", prep: "alle" },
    jacket: { name: "giacca", form: "f", art: "la", prep: "alla" },
  };
  return table[g] || { name: g, form: "m", art: "il", prep: "al" };
}

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const pastPart = (form) => ({ m: "abbinato", f: "abbinata", mp: "abbinati", fp: "abbinate" }[form]);
const verb = (form) => (form.endsWith("p") ? "funzionano" : "funziona");

function describeBalance(keys) {
  const n = keys.filter(isNeutral).length;
  const w = keys.filter(isWarm).length;
  const c = keys.filter(isCool).length;
  if (n === keys.length) return "completamente neutro, elegante e senza rischi cromatici";
  if (n >= keys.length - 1) return "essenzialmente neutro, con un solo accento di colore";
  if (w > c) return "su toni caldi, bilanciati da neutri che evitano l'eccesso";
  if (c > w) return "su toni freschi, con i neutri che tengono insieme la palette";
  return "equilibrato tra toni diversi";
}


// ── Altre lingue: frasi da i18n/explain.js ("capo in <colore>", niente concordanze) ──
function fx() { return EXPLAIN[LANG] || EXPLAIN.en; }
function fcol(k) { const L = fx(); const t = __t(ALL_COLORS[k]?.label || k || ""); return L.keepCase ? t : t.toLowerCase(); }
function fpair(c) {
  const L = fx(); const cs = [c.primary, c.secondary, c.third].filter(Boolean).map(fcol);
  return cs.length > 1 ? `${cs.slice(0, -1).join(", ")} ${L.and} ${cs[cs.length - 1]}` : cs[0] || "";
}
function fgarment(g, { topType, bottomIsSkirt }) {
  const G = fx().G;
  if (g === "top") return topType === "tshirt" ? G.tshirt : G.shirt;
  if (g === "pants") return bottomIsSkirt ? G.skirt : G.pants;
  return G[g] || G.shirt;
}
function foreignNarrative({ occasion, g1, g2, c1, c2, keys, acc, opts }) {
  const L = fx(), A = fgarment(g1, opts), B = fgarment(g2, opts), p1 = c1.primary, p2 = c2.primary;
  const n = keys.filter(isNeutral).length, w = keys.filter(isWarm).length, c = keys.filter(isCool).length;
  const bal = n === keys.length ? "all" : n >= keys.length - 1 ? "one" : w > c ? "warm" : c > w ? "cool" : "mix";
  const parts = [L.intro[occasion] + " " + L.balance(L.bal[bal])];
  const why = isNeutral(p1) && isNeutral(p2) ? L.why.both : isNeutral(p1) ? L.why.n1(A, B) : isNeutral(p2) ? L.why.n2(A, B)
    : autumnPair(p1, p2) ? L.why.autumn(fcol(p1), fcol(p2), autumnDark(p1, p2))
    : cat(p1) === cat(p2) ? L.why.same : L.why.contrast(fcol(p1), fcol(p2));
  parts.push(L.main(A, fpair(c1), B, fpair(c2), why));
  const X = L.acc, out = [];
  const { shoes, belt, socks, jacket, tie } = acc;
  if (shoes && belt) {
    if (shoes === belt) out.push(X.sameSB(fcol(shoes), occasion === "formale"));
    else if (isBrown(shoes) && isBrown(belt)) out.push(X.brownSB(fcol(shoes), fcol(belt)));
    else out.push(X.sb(fcol(shoes), fcol(belt)));
  } else if (shoes) {
    if (isNeutral(shoes)) out.push(X.shoesNeutral(fcol(shoes)));
    else if (isBrown(shoes) && keys.some(isWarm)) out.push(X.shoesWarm(fcol(shoes)));
    else if (isBrown(shoes)) out.push(X.shoesBrown(fcol(shoes)));
    else out.push(X.shoes(fcol(shoes)));
  }
  if (socks) {
    const s = fcol(socks);
    if (opts.pantsKey && socks === opts.pantsKey) out.push(X.socksPants(s));
    else if (opts.shoesKey && socks === opts.shoesKey) out.push(X.socksShoes(s));
    else if (["bianco", "panna", "grigio_chiaro"].includes(socks)) out.push(X.socksSport(s));
    else if (opts.pantsKey && cat(socks) === cat(opts.pantsKey)) out.push(X.socksFamily(s));
    else if (isNeutral(socks)) out.push(X.socksNeutral(s));
    else out.push(X.socks(s));
  }
  if (jacket) out.push(isNeutral(jacket) ? X.jacketNeutral(fcol(jacket)) : X.jacket(fcol(jacket)));
  if (tie) out.push(X.tie(fcol(tie)));
  if (opts.female) {
    if (acc.collant) out.push(X.collant(fcol(acc.collant)));
    if (acc.borsa) out.push(X.bag(fcol(acc.borsa)));
    if (acc.gioielli) out.push(X.jewels(fcol(acc.gioielli)));
  }
  if (out.length) parts.push(L.accLead + out.join("; ") + ".");
  parts.push(L.end[occasion]);
  return parts.join(" ");
}
function foreignDress({ occasion, dressColor, acc }) {
  const L = fx(), X = L.acc, out = [];
  const nc = dressColor.third ? 3 : dressColor.secondary ? 2 : 1;
  const parts = [L.dIntro[occasion], L.dMain(fpair(dressColor), nc, isNeutral(dressColor.primary))];
  if (acc.shoes) out.push(isNeutral(acc.shoes) ? X.dShoesNeutral(fcol(acc.shoes)) : X.dShoes(fcol(acc.shoes)));
  if (acc.collant) out.push(X.collant(fcol(acc.collant)));
  if (acc.belt) out.push(X.dBelt(fcol(acc.belt)));
  if (acc.jacket) out.push(X.dJacket(fcol(acc.jacket)));
  if (acc.borsa) out.push(X.dBag(fcol(acc.borsa)));
  if (acc.gioielli) out.push(X.jewels(fcol(acc.gioielli)));
  if (out.length) parts.push(L.accLead + out.join("; ") + ".");
  parts.push(L.dEnd[occasion]);
  return parts.join(" ");
}

function buildNarrative(args) {
  if (LANG !== "it") return foreignNarrative(args);
  const { occasion, g1, g2, c1, c2, keys, acc, opts } = args;
  const a = garmentInfo(g1, opts);
  const b = garmentInfo(g2, opts);
  const p1 = c1.primary, p2 = c2.primary;
  const parts = [];

  parts.push({
    formale: "In un contesto formale la palette deve essere sobria e rigorosa.",
    semiformale: "In un'occasione semiformale la palette deve essere curata, ma può concedersi qualche accento.",
    casual: "In un look casual la palette può essere più espressiva e libera.",
  }[occasion] + ` Questo outfit è ${describeBalance(keys)}.`);

  let why;
  if (isNeutral(p1) && isNeutral(p2)) {
    why = "entrambi i capi sono neutri: insieme creano una base elegante e senza tensioni";
  } else if (isNeutral(p1)) {
    why = `${a.art} ${a.name} ${a.form.endsWith("p") ? "fanno" : "fa"} da base neutra e ${a.form.endsWith("p") ? "lasciano" : "lascia"} risaltare il colore ${b.name === "scarpe" ? "delle" : b.art === "il" ? "del" : "della"} ${b.name}`;
  } else if (isNeutral(p2)) {
    why = `${b.art} ${b.name} ${b.form.endsWith("p") ? "bilanciano" : "bilancia"} il colore ${a.name === "scarpe" ? "delle" : a.art === "il" ? "del" : "della"} ${a.name}, evitando un eccesso cromatico`;
  } else if (autumnPair(p1, p2)) {
    why = `${colorAdj(p1)} e ${colorAdj(p2)} sono due tonalità calde e profonde che si completano in modo naturale, un classico autunnale${autumnDark(p1, p2) ? ". Sono entrambi scuri: un capo o un accessorio chiaro, come panna o beige, alleggerisce l'insieme" : ""}`;
  } else if (cat(p1) === cat(p2)) {
    why = "i due colori appartengono alla stessa famiglia e creano un elegante tono su tono";
  } else {
    why = `il contrasto tra ${colorAdj(p1)} e ${colorAdj(p2)} è bilanciato: un tono fa da ancora all'altro`;
  }
  const formBoth = a.form.endsWith("p") ? a.form : a.form;
  parts.push(`${cap(a.art)} ${a.name} ${colorPair(c1, a.form)} ${pastPart(formBoth)} ${b.prep} ${b.name} ${colorPair(c2, b.form)} ${verb(a.form)} perché ${why}.`);

  const accParts = [];
  const { shoes, belt, socks, jacket, tie } = acc;
  if (shoes && belt) {
    if (shoes === belt) {
      accParts.push(`scarpe e cintura sono dello stesso colore (${colorAdj(shoes, "fp")})${occasion === "formale" ? ", come richiede la regola del formale" : " e tengono unito l'outfit"}`);
    } else if (isBrown(shoes) && isBrown(belt)) {
      accParts.push(`scarpe ${colorAdj(shoes, "fp")} e cintura ${colorAdj(belt, "f")} restano nella famiglia dei marroni, come vuole la regola degli accessori in pelle`);
    } else {
      accParts.push(`scarpe ${colorAdj(shoes, "fp")} e cintura ${colorAdj(belt, "f")} sono coordinate e non creano dissonanze`);
    }
  } else if (shoes) {
    if (isNeutral(shoes)) accParts.push(`le scarpe ${colorAdj(shoes, "fp")} sono neutre e si integrano con tutto l'outfit`);
    else if (isBrown(shoes) && keys.some(isWarm)) accParts.push(`le scarpe ${colorAdj(shoes, "fp")} richiamano i toni caldi dell'outfit`);
    else if (isBrown(shoes)) accParts.push(`le scarpe ${colorAdj(shoes, "fp")} aggiungono un tocco caldo che ammorbidisce la palette`);
    else accParts.push(`le scarpe ${colorAdj(shoes, "fp")} completano la palette senza elementi fuori contesto`);
  }
  if (socks) {
    if (opts.pantsKey && socks === opts.pantsKey) accParts.push(`i calzini ${colorAdj(socks, "mp")} riprendono il pantalone e allungano la figura`);
    else if (opts.shoesKey && socks === opts.shoesKey) accParts.push(`i calzini ${colorAdj(socks, "mp")} proseguono le scarpe, così il piede resta un'unica linea`);
    else if (["bianco", "panna", "grigio_chiaro"].includes(socks)) accParts.push(`i calzini ${colorAdj(socks, "mp")} sono quelli sportivi, bassi e puliti`);
    else if (opts.pantsKey && cat(socks) === cat(opts.pantsKey)) accParts.push(`i calzini ${colorAdj(socks, "mp")} restano nella famiglia del pantalone e non spezzano la gamba`);
    else if (isNeutral(socks)) accParts.push(`i calzini ${colorAdj(socks, "mp")} sono discreti e non spezzano la linea della gamba`);
    else accParts.push(`i calzini ${colorAdj(socks, "mp")} si armonizzano con la palette senza distrarre`);
  }
  if (jacket) {
    accParts.push(isNeutral(jacket)
      ? `la giacca ${colorAdj(jacket, "f")} avvolge l'outfit senza alterarne l'equilibrio`
      : `la giacca ${colorAdj(jacket, "f")} dialoga con i capi sottostanti senza sovrastarli`);
  }
  if (tie) accParts.push(`la cravatta ${colorAdj(tie, "f")} dà il tocco finale e resta coerente con la camicia`);
  if (opts.female) {
    if (acc.collant) accParts.push(`i collant ${colorAdj(acc.collant, "mp")} accompagnano le scarpe chiuse in modo discreto`);
    if (acc.borsa) accParts.push(`la borsa ${colorAdj(acc.borsa, "f")} si coordina con scarpe e accessori`);
    if (acc.gioielli) accParts.push(`i gioielli in ${colorAdj(acc.gioielli)} aggiungono un punto luce senza appesantire`);
  }
  if (accParts.length) parts.push(`Accessori: ${accParts.join("; ")}.`);

  parts.push({
    formale: "Il risultato è un outfit formale pulito, dove ogni colore è al servizio dell'eleganza.",
    semiformale: "Il risultato è un outfit semiformale equilibrato, curato nei dettagli.",
    casual: "Il risultato è un look casual armonioso, libero ma non casuale.",
  }[occasion]);
  return parts.join(" ");
}

function buildDressNarrative(args) {
  if (LANG !== "it") return foreignDress(args);
  const { occasion, dressColor, acc } = args;
  const parts = [];
  parts.push({
    formale: "In un contesto formale il vestito deve essere sobrio ed elegante.",
    semiformale: "In un'occasione semiformale il vestito può concedersi colori più morbidi, restando curato.",
    casual: "In un look casual il vestito può essere più espressivo e libero nel colore.",
  }[occasion]);
  parts.push(`L'outfit ruota intorno al vestito ${colorPair(dressColor, "m")}${dressColor.third ? " (tricolore)" : dressColor.secondary ? " (bicolore)" : ""}, ${isNeutral(dressColor.primary) ? "una base neutra ed essenziale" : "un colore protagonista ben definito"}.`);
  const accParts = [];
  if (acc.shoes) accParts.push(isNeutral(acc.shoes)
    ? `le scarpe ${colorAdj(acc.shoes, "fp")} restano neutre e non competono con il vestito`
    : `le scarpe ${colorAdj(acc.shoes, "fp")} dialogano con il vestito senza sovrastarlo`);
  if (acc.collant) accParts.push(`i collant ${colorAdj(acc.collant, "mp")} accompagnano le scarpe chiuse con discrezione`);
  if (acc.belt) accParts.push(`la cintura ${colorAdj(acc.belt, "f")} segna la vita senza spezzare il vestito`);
  if (acc.jacket) accParts.push(`la giacca ${colorAdj(acc.jacket, "f")} avvolge l'insieme restando coerente`);
  if (acc.borsa) accParts.push(`la borsa ${colorAdj(acc.borsa, "f")} si coordina con scarpe e vestito`);
  if (acc.gioielli) accParts.push(`i gioielli in ${colorAdj(acc.gioielli)} aggiungono un punto luce senza appesantire`);
  if (accParts.length) parts.push(`Accessori: ${accParts.join("; ")}.`);
  parts.push({
    formale: "Il risultato è un outfit formale pulito, con il vestito protagonista.",
    semiformale: "Il risultato è un outfit semiformale equilibrato tra vestito e accessori.",
    casual: "Il risultato è un look casual armonioso e personale.",
  }[occasion]);
  return parts.join(" ");
}

function Card({ text }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-50">
        <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider"><Ico e="✨" /> Perché funziona questo outfit</h4>
      </div>
      <div className="px-5 py-5">
        <p className={`text-sm text-gray-700 leading-relaxed ${open ? "" : "line-clamp-3"}`}>{text}</p>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
          className="mt-2 min-h-[36px] text-sm font-semibold text-gray-900 underline underline-offset-4">
          {open ? "Mostra meno" : "Leggi tutto"}
        </button>
      </div>
    </div>
  );
}

export default function OutfitExplanation({
  occasion, garment1, garment2, firstColor, secondColor,
  topColor, pantsColor, jacketColor, shoesColor, selectedAccessories = {},
  isDressMode = false, dressColor, gender, topType = "shirt", bottomIsSkirt = false,
}) {
  const female = gender === "donna";
  if (isDressMode) {
    if (!occasion || !dressColor?.primary) return null;
    return <Card text={buildDressNarrative({ occasion, dressColor, acc: { ...selectedAccessories, shoes: shoesColor || selectedAccessories.shoes } })} />;
  }
  if (!occasion || !firstColor?.primary || !secondColor?.primary) return null;
  const chosen = [garment1, garment2];
  const acc = {
    ...selectedAccessories,
    shoes: chosen.includes("shoes") ? null : shoesColor,
    jacket: chosen.includes("jacket") ? null : jacketColor,
    socks: female ? null : selectedAccessories.socks,
    tie: female ? null : selectedAccessories.tie,
  };
  const keys = [topColor, pantsColor, shoesColor, jacketColor].filter(Boolean);
  const text = buildNarrative({
    occasion, g1: garment1, g2: garment2, c1: firstColor, c2: secondColor, keys, acc,
    opts: { topType, bottomIsSkirt, female, pantsKey: pantsColor, shoesKey: shoesColor },
  });
  return <Card text={text} />;
}
