// Elenca tutti i testi che l'app mostra (per scrivere i dizionari): node i18n/extract.mjs > i18n/strings.json
import fs from "node:fs"; import path from "node:path";
import { transformI18n } from "./vite-i18n.mjs";
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(jsx?|mjs)$/.test(f) && !/i18n\.js$/.test(f)) files.push(p); } })("src");
const seen = new Map();
for (const f of files) {
  const out = transformI18n(fs.readFileSync(f, "utf8"), path.resolve(f));
  for (const m of out.matchAll(/__tt?\("((?:[^"\\]|\\.)*)"/g)) {
    const s = JSON.parse(`"${m[1]}"`);
    if (!seen.has(s)) seen.set(s, f.replace(/^src\//, ""));
  }
}
const obj = {}; for (const [s, f] of seen) obj[s] = f;
process.stdout.write(JSON.stringify(obj, null, 1));
