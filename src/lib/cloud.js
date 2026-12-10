// Account e salvataggio online: guardaroba e preferiti restano sul dispositivo e, con un account, vengono copiati online.
// - primo accesso su un dispositivo: unisce i capi del telefono con quelli dell'account (non si perde nulla)
// - poi: ogni modifica viene inviata; all'apertura (e al ritorno nell'app) si scaricano le modifiche fatte altrove
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY, GOOGLE_LOGIN } from "@/config";
import { toast } from "sonner";
import { loadWardrobe, replaceWardrobe, WARDROBE_EVT } from "@/lib/wardrobe";
import { loadFavorites, saveFavorites, FAV_EVT } from "@/lib/favorites";

export const cloudEnabled = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
export const supabase = cloudEnabled ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" } }) : null;
export const googleEnabled = cloudEnabled && GOOGLE_LOGIN;
// Nell'APK l'app gira da questo indirizzo interno: l'accesso Google si apre nel browser del telefono e torna con com.stileperfetto.app://login
export const inApk = typeof location !== "undefined" && location.host === "appassets.androidplatform.net";

const LINK_KEY = "huefit_cloud_utente";      // account a cui è collegato questo dispositivo
const DIRTY_KEY = "huefit_cloud_da_inviare";  // modifiche non ancora inviate (es. offline)
const STATUS_EVT = "huefit-cloud";
let status = { state: "idle", at: null, error: null };
const setStatus = (s) => { status = { ...status, ...s }; window.dispatchEvent(new CustomEvent(STATUS_EVT)); };
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* */ } } };

const byId = (a, b) => { const m = new Map(); for (const x of [...a, ...b]) if (x?.id) m.set(x.id, x); return [...m.values()]; };

async function currentUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user || null;
}

let applying = false; // mentre scriviamo i dati scaricati, non li rimandiamo indietro
function applyLocal(wardrobe, favorites) {
  applying = true;
  try { replaceWardrobe(wardrobe); saveFavorites(favorites, { silent: true }); } finally { applying = false; }
}

export async function push() {
  const user = await currentUser();
  if (!user || ls.get(LINK_KEY) !== user.id) return;
  setStatus({ state: "saving" });
  const { error } = await supabase.from("user_data").upsert({ user_id: user.id, wardrobe: loadWardrobe(), favorites: loadFavorites(), updated_at: new Date().toISOString() });
  if (error) { ls.set(DIRTY_KEY, "1"); setStatus({ state: "error", error: "Salvataggio online non riuscito: riproverò." }); return; }
  ls.set(DIRTY_KEY, null); setStatus({ state: "saved", at: new Date(), error: null });
}

export async function pull() {
  const user = await currentUser();
  if (!user) return;
  setStatus({ state: "syncing" });
  const { data, error } = await supabase.from("user_data").select("wardrobe, favorites").eq("user_id", user.id).maybeSingle();
  if (error) { setStatus({ state: "error", error: "Non riesco a raggiungere il salvataggio online." }); return; }
  const linked = ls.get(LINK_KEY) === user.id;
  if (!linked) {
    // primo accesso su questo dispositivo: unisco tutto
    const lw = loadWardrobe(), cw = data?.wardrobe || { gender: null, items: [] };
    applyLocal({ gender: lw.gender || cw.gender, items: byId(cw.items || [], lw.items) }, byId(data?.favorites || [], loadFavorites()));
    ls.set(LINK_KEY, user.id);
    await push();
    return;
  }
  if (ls.get(DIRTY_KEY)) { await push(); return; } // modifiche locali non ancora inviate: vincono loro
  if (data) applyLocal(data.wardrobe || { gender: null, items: [] }, data.favorites || []);
  else await push();
  setStatus({ state: "saved", at: new Date() });
}

let timer = null;
const schedule = () => { if (applying) return; ls.set(DIRTY_KEY, "1"); clearTimeout(timer); timer = setTimeout(push, 800); };

export function startCloud() {
  if (!supabase) return;
  // Ritorno dall'accesso con Google: ?code=… (o ?error=…) nell'indirizzo
  const q = new URLSearchParams(location.search);
  if (q.has("code") || q.has("error")) {
    const err = q.get("error_description");
    supabase.auth.getSession().then(({ data }) => {
      history.replaceState(null, "", location.pathname + "#/Account");
      window.dispatchEvent(new PopStateEvent("popstate")); window.dispatchEvent(new HashChangeEvent("hashchange"));
      if (data.session) toast.success("Accesso con Google effettuato: guardaroba e preferiti ora sono salvati online");
      else toast.error(err ? "Accesso con Google non riuscito: " + err : "Accesso con Google non riuscito: riprova.");
    });
  }
  window.addEventListener(WARDROBE_EVT, schedule);
  window.addEventListener(FAV_EVT, (e) => { if (!e.detail?.silent) schedule(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") pull(); });
  supabase.auth.onAuthStateChange((event) => { if (event === "SIGNED_IN") pull(); });
  pull();
}

// ── Accesso con codice via email ──
export async function sendCode(email) {
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  if (!error) return;
  if (error.status === 429) throw new Error("Hai chiesto troppi codici: aspetta un minuto e riprova.");
  if (error.status === 400 || error.status === 422) throw new Error("Questo indirizzo email non sembra valido: controllalo e riprova.");
  if (!navigator.onLine) throw new Error("Sei offline: collegati a Internet e riprova.");
  throw new Error("Il servizio email al momento non risponde: riprova tra qualche minuto.");
}
export async function verifyCode(email, token) {
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) throw new Error(error.status === 429 ? "Troppi tentativi: aspetta un minuto e riprova." : "Codice non valido o scaduto: controlla di aver scritto tutte le cifre, oppure fatti mandare un nuovo codice.");
}
export async function signInWithGoogle() {
  const redirectTo = inApk ? "com.stileperfetto.app://login" : location.origin + location.pathname;
  const { data, error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo, skipBrowserRedirect: true, queryParams: { prompt: "select_account" } } });
  if (error || !data?.url) throw new Error("Non riesco ad aprire l'accesso con Google. Riprova.");
  location.href = data.url; // nell'APK si apre nel browser del telefono (Google non permette l'accesso dentro le app)
}
export async function signOut() {
  await supabase.auth.signOut();
  ls.set(LINK_KEY, null); ls.set(DIRTY_KEY, null);
  setStatus({ state: "idle", at: null });
}
export async function deleteAccount() {
  const { error } = await supabase.rpc("delete_my_account");
  if (error) throw new Error("Non sono riuscito a eliminare l'account. Riprova.");
  await signOut();
}

export function useCloud() {
  const [user, setUser] = useState(null);
  const [st, setSt] = useState(status);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user || null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user || null));
    const on = () => setSt(status);
    window.addEventListener(STATUS_EVT, on);
    return () => { sub.subscription.unsubscribe(); window.removeEventListener(STATUS_EVT, on); };
  }, []);
  return { enabled: cloudEnabled, google: googleEnabled, user, status: st };
}
