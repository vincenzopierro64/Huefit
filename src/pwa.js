// Registra il service worker solo sul sito web (non nell'APK né in anteprime incorniciate)
export function registerPWA() {
  try {
    if (!("serviceWorker" in navigator) || (location.protocol !== "https:" && location.hostname !== "localhost") || location.hostname === "appassets.androidplatform.net" || window.top !== window.self) return;
  } catch { return; }
  navigator.serviceWorker.register("./sw.js").then((reg) => {
    const offer = (worker) => { window.__huefitUpdate = worker; window.dispatchEvent(new CustomEvent("huefit-update", { detail: worker })); };
    // L'aggiornamento si applica solo all'apertura o al ritorno nell'app, mai mentre la si sta usando
    let openedAt = Date.now();
    const fresh = () => Date.now() - openedAt < 8000;
    let pending = null;
    const ready = (w) => { if (fresh()) offer(w); else pending = w; };
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener("updatefound", () => {
      const w = reg.installing;
      w?.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) ready(w); });
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      openedAt = Date.now();
      if (pending || reg.waiting) { offer(pending || reg.waiting); pending = null; }
    });
    // controlla aggiornamenti quando l'app torna in primo piano
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
  }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (!reloaded) { reloaded = true; location.reload(); } });
}
