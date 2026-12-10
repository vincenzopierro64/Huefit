import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

// Banner di aggiornamento in basso, a portata di pollice (sopra la barra di navigazione)
export default function UpdateBanner({ raised = false }) {
  const [worker, setWorker] = useState(() => window.__huefitUpdate || null);
  useEffect(() => {
    const on = (e) => setWorker(() => e.detail);
    window.addEventListener("huefit-update", on);
    return () => window.removeEventListener("huefit-update", on);
  }, []);
  if (!worker) return null;
  return (
    <div className={`fixed left-0 right-0 z-[55] px-4 ${raised ? "bottom-36" : "bottom-20"} sm:bottom-6`} style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
      <div role="status" className="max-w-md mx-auto bg-gray-900 text-white rounded-2xl shadow-2xl p-4">
        <p className="text-sm font-semibold flex items-center gap-2"><RefreshCw className="w-4 h-4" /> Nuova versione di HueFit disponibile</p>
        <div className="flex gap-2 mt-3">
          <button type="button" onClick={() => setWorker(null)} className="flex-1 min-h-[48px] rounded-xl border border-white/25 text-sm font-semibold">Più tardi</button>
          <button type="button" onClick={() => worker.postMessage("skipWaiting")} className="flex-[2] min-h-[48px] rounded-xl bg-white text-gray-900 text-sm font-bold">Aggiorna</button>
        </div>
      </div>
    </div>
  );
}
