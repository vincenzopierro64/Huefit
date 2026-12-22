// Tema dell'app: "auto" segue il telefono, oppure "chiaro" / "scuro" scelti in Account.
import { useEffect, useState } from "react";

const KEY = "huefit_tema";
const mq = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null);
export const getTheme = () => { try { return localStorage.getItem(KEY) || "auto"; } catch { return "auto"; } };
const isDark = (t) => t === "scuro" || (t === "auto" && !!mq()?.matches);

export function applyTheme(t = getTheme()) {
  const dark = isDark(t);
  document.documentElement.classList.toggle("dark", dark);
  window.dispatchEvent(new CustomEvent("huefit-theme", { detail: dark }));
}
export function setTheme(t) { try { localStorage.setItem(KEY, t); } catch { /* */ } applyTheme(t); }
export function startTheme() {
  applyTheme();
  mq()?.addEventListener?.("change", () => { if (getTheme() === "auto") applyTheme("auto"); });
}
/** true se in questo momento l'app è in tema scuro (si aggiorna da solo) */
export function useDarkTheme() {
  const [dark, setDark] = useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("dark"));
  useEffect(() => { const on = (e) => setDark(!!e.detail); window.addEventListener("huefit-theme", on); return () => window.removeEventListener("huefit-theme", on); }, []);
  return dark;
}
