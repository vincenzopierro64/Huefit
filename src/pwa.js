import { toast } from "sonner";

// Registra il service worker solo sul sito web (non nell'APK né in anteprime incorniciate)
export function registerPWA() {
  try {
    if (!("serviceWorker" in navigator) || (location.protocol !== "https:" && location.hostname !== "localhost") || location.hostname === "appassets.androidplatform.net" || window.top !== window.self) return;
  } catch { return; }
  navigator.serviceWorker.register("./sw.js").then((reg) => {
    const offer = (worker) => toast("Nuova versione di HueFit disponibile", {
      duration: Infinity,
      action: { label: "Aggiorna", onClick: () => worker.postMessage("skipWaiting") },
    });
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener("updatefound", () => {
      const w = reg.installing;
      w?.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) offer(w); });
    });
    // controlla aggiornamenti quando l'app torna in primo piano
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
  }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (!reloaded) { reloaded = true; location.reload(); } });
}
