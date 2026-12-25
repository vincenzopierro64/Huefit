import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Loader2, Share2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { outfitImage, prepareShare, sendShare, downloadShare } from "@/lib/shareOutfit";

/** Pulsante "Condividi": mostra l'immagine dell'outfit e la manda all'app scelta. getData() → { pieces, title, avatar } */
export default function ShareOutfit({ getData, className = "", children }) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(null);
  const url = useRef(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;
    let alive = true;
    setReady(null);
    const t = setTimeout(async () => { // dopo l'apertura: disegnare l'avatar occupa il telefono per un attimo
      try {
        const r = await prepareShare(await outfitImage(getData()));
        if (!alive) return;
        url.current = URL.createObjectURL(r.blob); setReady({ ...r, url: url.current });
      } catch { if (alive) { toast.error("Non sono riuscito a creare l'immagine: riprova."); setOpen(false); } }
    }, 260);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    // il tasto Indietro del telefono chiude il riquadro, non la pagina
    window.history.pushState({ ...(window.history.state || {}), huefitShare: true }, ""); const back = () => setOpen(false); window.addEventListener("popstate", back);
    const esc = (e) => e.key === "Escape" && setOpen(false); window.addEventListener("keydown", esc);
    return () => {
      alive = false; clearTimeout(t); document.body.style.overflow = prev;
      window.removeEventListener("popstate", back); window.removeEventListener("keydown", esc);
      if (window.history.state?.huefitShare) window.history.back();
      if (url.current) { URL.revokeObjectURL(url.current); url.current = null; }
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = async () => {
    const r = await sendShare(ready);
    if (r === "ok") close(); else if (r === "error") toast.error("La condivisione non è riuscita: riprova.");
  };
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className} aria-label={children ? undefined : "Condividi"}>{children || <Share2 className="w-4 h-4" />}</button>
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div key="share" role="dialog" aria-modal="true" aria-label="Condividi l'outfit" className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/60" onClick={close}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <motion.div onClick={(e) => e.stopPropagation()} className="w-full max-w-md max-h-[94vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-4 space-y-3"
                initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }} transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }} style={{ paddingBottom: "calc(16px + env(safe-area-inset-bottom))" }}>
                <div className="flex items-center">
                  <h2 className="flex-1 text-lg font-bold text-gray-900">Condividi l'outfit</h2>
                  <button type="button" aria-label="Chiudi" onClick={close} className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-gray-500"><X className="w-5 h-5" /></button>
                </div>
                <div className="mx-auto w-full rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 flex items-center justify-center" style={{ aspectRatio: "1080 / 1350", maxWidth: "min(100%, calc(56vh * 0.8))" }}>
                  {ready ? <img src={ready.url} alt="Anteprima dell'outfit da condividere" className="w-full h-full" />
                    : <span role="status" className="flex flex-col items-center gap-2 text-sm text-gray-600"><Loader2 className="w-6 h-6 animate-spin" /> Preparo l'immagine…</span>}
                </div>
                <button type="button" disabled={!ready} onClick={() => (ready.native ? send() : downloadShare(ready))}
                  className="w-full min-h-[52px] rounded-full bg-gray-900 text-white text-base font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98] transition-transform">
                  {!ready || ready.native ? <><Share2 className="w-5 h-5" /> Condividi</> : <><Download className="w-5 h-5" /> Scarica l'immagine</>}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>, document.body)}
    </>
  );
}
