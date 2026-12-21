// Risultato dell'abbinamento veloce: i capi si scelgono in qualsiasi ordine e solo le scelte dell'utente contano.
// Controlla che non esistano vicoli ciechi e che ogni outfit completato rispetti il codice di stile.
import { applies, candidates, options, isRequired, ORDER, STARTING_PIECES, settle, openOptions, strictOptions, complete, canComplete } from "../src/engine/outfit.js";
import { violations, shoeTypes, shoeStyleOf } from "../src/engine/style.js";
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const any = (l) => l[Math.floor(rnd() * l.length)];
const shuffle = (l) => l.map((v) => [rnd(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
const bad = new Map(), hit = (k, ex) => bad.set(k, [(bad.get(k)?.[0] || 0) + 1, bad.get(k)?.[1] || ex]);
const N = Number(process.env.N || 6000); let slow = 0, freer = 0, t0 = Date.now();
for (let i = 0; i < N; i++) {
  const gender = any(["uomo", "donna"]), occasion = any(["formale", "semiformale", "casual"]), shoeType = any(shoeTypes(gender, occasion));
  const outfitType = gender === "donna" ? any(["two_piece", "dress"]) : "two_piece";
  const ctx = { gender, occasion, timeSlot: any(["giorno", "sera", "misto"]), outfitType, shoeType, ...shoeStyleOf(shoeType),
    topType: any(["shirt", "tshirt"]), bottomType: gender === "donna" ? any(["pants", "gonna"]) : "pants", pantsLength: occasion === "casual" ? any(["long", "short"]) : "long" };
  let start, cur;
  if (outfitType === "dress") { start = ["dress"]; cur = { dress: any(candidates("dress", ctx)) }; }
  else { const [a, b] = shuffle(STARTING_PIECES); const ca = any(candidates(a, ctx)); start = [a, b]; cur = { [a]: ca, [b]: any(options(b, ctx, { [a]: ca }, [a])) }; }
  const tag = () => `${JSON.stringify(ctx)} partenza=${start} ${JSON.stringify(cur)}`;
  const s0 = settle(ctx, cur, start);
  if (JSON.stringify(Object.keys(s0).sort()) !== JSON.stringify([...start].filter((p) => applies(p, ctx)).sort())) hit("comparsi capi non scelti", tag());
  if (!canComplete(ctx, cur)) hit("partenza senza completamento", tag());
  const auto = complete(ctx, cur);
  if (violations(ctx, auto, ORDER, Object.keys(auto)).length) hit("Completa tu: outfit non coerente", tag() + JSON.stringify(auto));
  for (const p of shuffle(ORDER.filter((q) => applies(q, ctx) && !start.includes(q)))) {
    const t1 = performance.now(), opts = openOptions(p, ctx, cur); slow = Math.max(slow, performance.now() - t1);
    if (!opts.length) { if (isRequired(p, ctx)) hit(`vicolo cieco: ${p}`, tag()); continue; }
    const rest = { ...cur }; delete rest[p];
    if (opts.some((c) => !strictOptions(p, ctx, rest).includes(c) || !canComplete(ctx, { ...rest, [p]: c }))) hit(`proposta non sicura: ${p}`, tag());
    if (p === "jacket" && !cur.shoes && opts.length > strictOptions(p, ctx, complete(ctx, cur)).length) freer++;
    if (!isRequired(p, ctx) && rnd() < 0.4) continue;
    cur = { ...cur, [p]: any(opts) };
    const after = settle(ctx, cur, start);
    if (JSON.stringify(Object.entries(after).sort()) !== JSON.stringify(Object.entries(cur).sort())) hit(`una scelta ha cambiato altri capi (${p})`, tag());
  }
  if (violations(ctx, cur, ORDER, Object.keys(cur)).length) hit("outfit finale non coerente", tag());
}
console.log(`percorsi casuali: ${N} in ${((Date.now() - t0) / 1000).toFixed(1)}s; giacca con più colori di prima in ${freer} casi; calcolo più lento ${slow.toFixed(0)} ms`);
for (const [k, [n, ex]] of bad) console.log(" -", n, k, "\n     es:", ex);
process.exit(bad.size ? 1 : 0);
