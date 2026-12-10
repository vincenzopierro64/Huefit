import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

const DURATION = 3000;

// Aggiornamento automatico: all'apertura (o al ritorno nell'app) mostra un banner in basso con una barra
// di avanzamento di ~3 secondi, poi attiva la nuova versione e ricarica. Nessun tocco richiesto.
export default function UpdateBanner({ raised = false }) {
  const [worker, setWorker] = useState(() => window.__huefitUpdate || null);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const on = (e) => setWorker(() => e.detail);
    window.addEventListener("huefit-update", on);
    return () => window.removeEventListener("huefit-update", on);
  }, []);
  useEffect(() => {
    if (!worker) return;
    const t0 = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / DURATION);
      setPct(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else worker.postMessage("skipWaiting"); // la pagina si ricarica quando la nuova versione prende il controllo
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [worker]);
  if (!worker) return null;
  return (
    <div className={`fixed left-0 right-0 z-[55] px-4 ${raised ? "bottom-36" : "bottom-20"} sm:bottom-6`} style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
      <div role="status" aria-live="polite" className="max-w-md mx-auto bg-gray-900 text-white rounded-2xl shadow-2xl p-4">
        <p className="text-sm font-semibold flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin" /> Aggiornamento di HueFit in corso…
          <span className="ml-auto tabular-nums text-white/70">{Math.round(pct * 100)}%</span>
        </p>
        <div className="mt-3 h-2 rounded-full bg-white/15 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct * 100)}>
          <div className="h-full rounded-full bg-gradient-to-r from-orange-400 via-emerald-400 to-sky-400" style={{ width: `${pct * 100}%` }} />
        </div>
        <p className="text-xs text-white/60 mt-2">Le tue scelte, il guardaroba e i preferiti restano salvati.</p>
      </div>
    </div>
  );
}
