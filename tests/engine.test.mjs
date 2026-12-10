// Test di proprietà del motore: tutte le combinazioni di contesto e capi di partenza.
import { ALL_COLORS } from "../src/components/colorEngine.jsx";
import { applies, candidates, options, normalize, compatible, STARTING_PIECES, isRequired, ORDER, accentOptions } from "../src/engine/outfit.js";
import { violations, shoeTypes, shoeStyleOf, shoeColorAllowed } from "../src/engine/style.js";
// tipi di scarpe rappresentativi per occasione (pelle, sneakers, sandali)
const TYPES = (g, o) => shoeTypes(g, o).filter((t) => ["stringate", "decollete", "sneakers", "mocassini", "sandali"].includes(t)).slice(0, 3);
const canon = new Map(); let canonBad = 0;
const NON = new Set(["nudo","nero_velato","fumo","oro","argento","oro_rosa","perle"]);
const VIVID = new Set(["red","pink","purple","warm","earth","blue","green"]);
const issues = new Map(); let checks = 0;
const bad = (k, ex) => { if (!issues.has(k)) issues.set(k, ex); };
const ctxs = [];
for (const gender of ["uomo","donna"]) for (const timeSlot of ["giorno","sera","misto"]) for (const occasion of ["formale","semiformale","casual"])
  for (const outfitType of gender === "donna" ? ["two_piece","dress"] : [null])
    for (const shoeType of TYPES(gender, occasion)) for (const pantsLength of (gender === "uomo" && occasion === "casual" ? ["long","short"] : ["long"]))
      ctxs.push({ gender, timeSlot, occasion, outfitType, shoeType, ...shoeStyleOf(shoeType), topType: "shirt", pantsLength, bottomType: gender === "donna" ? "gonna" : "pants" });
function check(ctx, start, out, tag) {
  checks++;
  for (const p of ["dress","top","bottom","shoes","jacket","socks","belt","hat","tie","collant","bag","jewels"]) {
    const v = out[p];
    if (!applies(p, ctx)) { if (v) bad(`pezzo non applicabile presente: ${p}`, tag); continue; }
    if (isRequired(p, ctx) && !v) bad(`obbligatorio mancante: ${p}`, tag);
    if (v && !ALL_COLORS[v]) bad(`colore inesistente ${p}=${v}`, tag);
    if (v && !["jewels","collant","bag","dress"].includes(p) && NON.has(v)) bad(`colore non da capo in ${p}`, tag);
    if (v && !start.includes(p)) {
      const rest = { ...out }; delete rest[p];
      if (!options(p, ctx, rest, start).includes(v)) bad(`selezione fuori dalle opzioni: ${p}`, tag + " " + JSON.stringify(out));
    }
  }
  if (ctx.occasion === "formale" && out.belt && out.shoes && out.belt !== out.shoes) bad("formale: cintura diversa dalle scarpe", tag);
  if (out.dress && ctx.occasion === "formale" && ["bianco","avorio","panna","crema","champagne","perla"].includes(out.dress)) bad("vestito bianco formale", tag);
  if (out.tie && out.top && out.tie === out.top) bad("cravatta uguale alla camicia", tag);
  if (out.shoes && !shoeColorAllowed(ctx.shoeType, out.shoes)) bad("colore non adatto al tipo di scarpa", tag);
  const v = violations(ctx, out, ORDER, start);
  if (v.length) { canonBad++; for (const x of v) { const k = x.replace(/=[a-z_]+/g, ""); if (!canon.has(k)) canon.set(k, [0, tag + " " + JSON.stringify(out)]); canon.get(k)[0]++; } }
}
const t0 = Date.now();
for (const ctx of ctxs) {
  if (ctx.outfitType === "dress") {
    const ds = candidates("dress", ctx);
    if (!ds.length) bad("nessun vestito", JSON.stringify(ctx));
    for (const d of ds) check(ctx, ["dress"], normalize(ctx, { dress: d }, ["dress"]), JSON.stringify(ctx) + " dress=" + d);
    continue;
  }
  for (const g1 of STARTING_PIECES) for (const g2 of STARTING_PIECES) {
    if (g1 === g2) continue;
    const c1s = candidates(g1, ctx);
    if (!c1s.length) bad(`nessun colore iniziale ${g1}`, JSON.stringify(ctx));
    for (const c1 of c1s) {
      const c2s = options(g2, ctx, { [g1]: c1 }, [g1]);
      if (!c2s.length) { bad(`nessun ${g2} per ${g1}=${c1}`, JSON.stringify(ctx)); continue; }
      const strict = c2s.filter(c2 => compatible(ctx, g1, c1, g2, c2));
      if (!strict.length) bad(`secondo capo non compatibile ${g1}=${c1} -> ${g2}`, JSON.stringify(ctx));
      const sample = c2s.length <= 4 ? c2s : [c2s[0], c2s[Math.floor(c2s.length/3)], c2s[Math.floor(2*c2s.length/3)], c2s[c2s.length-1]];
      for (const c2 of sample) {
        const start = [g1, g2];
        const out = normalize(ctx, { [g1]: c1, [g2]: c2 }, start);
        check(ctx, start, out, `${JSON.stringify(ctx)} ${g1}=${c1} ${g2}=${c2}`);
        // reattività/stabilità: cambiare un capo facoltativo produce ancora un outfit coerente
        for (const p of ["top","bottom","jacket","shoes"]) {
          if (start.includes(p) || !applies(p, ctx)) continue;
          const opts = options(p, ctx, Object.fromEntries(Object.entries(out).filter(([k]) => k !== p)), start);
          for (const v of [opts[0], opts[opts.length - 1]].filter(Boolean)) {
            const o2 = normalize(ctx, { ...out, [p]: v }, start);
            if (o2[p] !== v) bad(`scelta utente sovrascritta: ${p}=${v}`, `${JSON.stringify(ctx)} ${JSON.stringify(out)}`);
            check(ctx, start, o2, `dopo scelta ${p}=${v}`);
          }
        }
      }
    }
  }
}
// Capi multicolore: il primo capo di partenza bicolore o tricolore, il resto dell'outfit deve rispettarne tutti i colori
const pick = (l, n) => l.length <= n ? l : Array.from({ length: n }, (_, i) => l[Math.floor(i * (l.length - 1) / (n - 1))]);
let multiChecks = 0;
for (const base of ctxs) {
  if (base.outfitType === "dress") continue;
  for (const g1 of STARTING_PIECES) for (const c1 of pick(candidates(g1, base), 4)) {
    for (const a2 of pick(accentOptions(g1, 0, base, { [g1]: c1 }, []), 3)) {
      const thirds = [null, ...pick(accentOptions(g1, 1, { ...base, multi: { [g1]: [a2] } }, { [g1]: c1 }, []), 2)];
      for (const a3 of thirds) {
        const ctx = { ...base, multi: { [g1]: [a2, a3].filter(Boolean) } };
        for (const g2 of STARTING_PIECES) {
          if (g2 === g1) continue;
          const c2s = options(g2, ctx, { [g1]: c1 }, [g1]);
          if (!c2s.length) { bad(`multicolore: nessun ${g2}`, `${JSON.stringify(ctx)} ${g1}=${c1}`); continue; }
          for (const c2 of pick(c2s, 2)) {
            const start = [g1, g2];
            multiChecks++;
            check(ctx, start, normalize(ctx, { [g1]: c1, [g2]: c2 }, start), `multi ${JSON.stringify(ctx)} ${g1}=${c1} ${g2}=${c2}`);
          }
        }
      }
    }
  }
}
console.log(`di cui con capi multicolore: ${multiChecks}`);
console.log(`controlli: ${checks} in ${((Date.now()-t0)/1000).toFixed(1)}s, tipi di problema: ${issues.size}`);
for (const [k, ex] of issues) console.log(" -", k, "\n     es:", ex.slice(0, 260));
console.log(`outfit con violazioni del codice di stile: ${canonBad}/${checks}`);
for (const [k, [n, ex]] of [...canon].sort((a, b) => b[1][0] - a[1][0]).slice(0, 25)) console.log(" *", n, k, "\n     es:", ex.slice(0, 300));
if (canonBad) process.exitCode = 1;
process.exit(issues.size ? 1 : 0);
