// "Cosa mi manca?": il numero promesso dev'essere quello che si ottiene davvero aggiungendo il capo
import { gapSteps } from "@/engine/suggest";
const S = ["inverno", "mezza", "estate"];
const it = (piece, sub, c, extra = {}) => ({ id: piece + sub + c, piece, sub: sub || undefined, colors: [c], seasons: S, fit: "regolare", ...extra });
const run = (w, o) => { const g = gapSteps(w, o); let r; const t = Date.now(); while (!(r = g.next()).done); return { ...r.value, ms: Date.now() - t }; };
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("ERRORE:", m); } };
const small = [it("top", "tshirt", "bianco"), it("top", "shirt", "celeste"), it("bottom", "pants", "jeans"), it("shoes", "sneakers", "bianco")];
const cols = ["blu_navy", "bianco", "grigio", "celeste", "nero", "bordeaux", "verde_oliva", "beige", "marrone", "rosa_cipria", "blu", "antracite", "panna", "cammello", "senape"];
const big = [...cols.map((c, i) => it("top", i % 2 ? "shirt" : "tshirt", c)), ...cols.slice(0, 9).map((c) => it("bottom", "pants", c)), ...["blu_navy", "grigio", "nero", "cammello"].map((c) => it("jacket", "", c)),
  it("shoes", "sneakers", "bianco"), it("shoes", "stringate", "nero"), it("shoes", "mocassini", "marrone"), it("shoes", "stivaletti", "cioccolato")];
const woman = [it("top", "shirt", "bianco"), it("bottom", "gonna", "nero"), it("dress", "", "blu_navy"), it("shoes", "decollete", "nero")];
for (const [name, w, gender] of [["piccolo", small, "uomo"], ["grande", big, "uomo"], ["donna", woman, "donna"]]) for (const occasion of ["casual", "semiformale", "formale"]) {
  const r = run(w, { gender, occasion });
  console.log(name, occasion, `ora ${r.now}, ${r.ms} ms, manca [${r.need}] |`, r.tips.map((t) => `${t.item.sub || t.item.piece} ${t.color} +${t.count}`).join("; "));
  for (const t of r.tips) {
    const after = run([...w, { ...t.item, id: "nuovo" }], { gender, occasion }).now;
    if (t.item.piece === "jacket") { // aggiunta la giacca, quel colore non deve più risultare mancante
      const again = run([...w, { ...t.item, id: "nuovo" }], { gender, occasion }).tips.find((x) => x.item.piece === "jacket" && x.color === t.color);
      ok(!again && t.count > 0, `${name} ${occasion} giacca ${t.color}`);
    } else ok(after === r.now + t.count, `${name} ${occasion} ${t.item.piece} ${t.color}: promessi ${t.count}, reali ${after - r.now}`);
    ok(!w.some((x) => x.piece === t.item.piece && x.sub === t.item.sub && x.colors[0] === t.color), "capo già presente");
    if (name === "grande") break; // la prova completa sul guardaroba grande basta sul primo consiglio
  }
}
console.log(bad ? `${bad} errori` : "tutto ok"); process.exit(bad ? 1 : 0);
