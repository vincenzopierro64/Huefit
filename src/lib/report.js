// Segnalazioni anonime (errori dell'app) e proposte degli utenti, salvate su Supabase.
// Niente dati personali negli errori: solo messaggio tecnico, versione, lingua e tipo di app.
import { supabase } from "@/lib/cloud";
import { LANG } from "@/i18n";
import pkg from "../../package.json";

export const VERSION = pkg.version;
const platform = () => (location.host === "appassets.androidplatform.net" ? "android" : "web");
const clean = (s, n) => String(s || "").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "<email>").slice(0, n);

const sent = new Set();
function report(message, stack) {
  if (!supabase || sent.size >= 5) return;
  const m = clean(message, 500);
  if (!m || sent.has(m) || /ResizeObserver|Script error\.?$/i.test(m)) return;
  sent.add(m);
  supabase.from("app_errors").insert({ message: m, stack: clean(stack, 2000), page: clean(location.hash, 100), version: VERSION, lang: LANG, platform: platform() })
    .then(() => {}, () => {});
}
export function startErrorReports() {
  window.addEventListener("error", (e) => report(e.message, e.error?.stack));
  window.addEventListener("unhandledrejection", (e) => report(e.reason?.message || e.reason, e.reason?.stack));
}

/** Proposta di miglioramento: testo obbligatorio, email facoltativa per una risposta */
export async function sendFeedback(text, email) {
  if (!supabase) throw new Error("off");
  const { data } = await supabase.auth.getSession();
  const { error } = await supabase.from("feedback").insert({
    text: String(text).trim().slice(0, 2000), email: String(email || "").trim().slice(0, 200) || null,
    version: VERSION, lang: LANG, platform: platform(), user_id: data?.session?.user?.id || null,
  });
  if (error) throw error;
}
