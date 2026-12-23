import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, X } from "lucide-react";
import { MultiDot } from "./AccessoryResult";
import { ALL_COLORS } from "./colorEngine";
import { TILE_ON } from "./ChoiceGroup";
import { icoNode } from "@/components/Ico";

/**
 * Capi affiancati, 3 per riga. Toccandone uno si apre sotto la sua riga il pannello per modificarlo;
 * si chiude ritoccando il riquadro, con la X o con "Fatto". Resta aperto un solo pannello alla volta.
 * items: [{ key, label, icon, colors: [], none, status, suggested }]
 */
// Scorre la pagina fino a un elemento (posizione calcolata quando l'animazione è finita: sul telefono lo
// scorrimento "morbido" si interrompe se la pagina cambia altezza mentre scorre). Se l'utente tocca lo schermo, non insiste.
export function scrollToEl(getEl, offset = 80, delay = 300) {
  let touched = false; const stop = () => { touched = true; };
  window.addEventListener("touchstart", stop, { once: true, passive: true }); window.addEventListener("wheel", stop, { once: true, passive: true });
  const go = (smooth) => { const el = getEl(); if (!el || touched) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
    if (Math.abs(window.scrollY - top) > 4) window.scrollTo({ top, behavior: smooth ? "smooth" : "auto" }); };
  setTimeout(() => go(true), delay);
  setTimeout(() => { go(false); window.removeEventListener("touchstart", stop); window.removeEventListener("wheel", stop); }, delay + 800);
}

export default function PieceTiles({ items, open, onOpen, renderPanel, onDone }) {
  const COLS = 3;
  const gridRef = useRef(null);
  const doneRef = useRef(null);
  const [nudge, setNudge] = useState(false);
  // Scelto il colore (e non resta un altro colore da scegliere), porto "Fatto" in vista sopra le barre in basso
  // e lo faccio pulsare un attimo: non bisogna andarlo a cercare.
  const onPanelClick = (e) => {
    if (!e.target.closest?.("button[aria-label^='Colore '], [data-pick-done]")) return;
    const panel = e.currentTarget;
    setTimeout(() => {
      if (panel.querySelector("[data-needs-pick]") || !doneRef.current) return;
      const bars = [...document.querySelectorAll(".fixed.bottom-0, .fixed.bottom-16")].reduce((t, b) => Math.max(t, window.innerHeight - b.getBoundingClientRect().top), 0);
      const r = doneRef.current.getBoundingClientRect();
      const limit = window.innerHeight - bars - 16;
      if (r.bottom > limit || r.top < 80) window.scrollTo({ top: Math.max(0, window.scrollY + r.bottom - limit), behavior: "smooth" });
      setNudge(true); setTimeout(() => setNudge(false), 1600);
    }, 380);
  };
  // aprendo un capo, la pagina scende e mostra solo il suo pannello
  useEffect(() => { if (open && items.some((i) => i.key === open)) scrollToEl(() => document.getElementById(`capo-${open}`), 72, 280); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const at = items.findIndex((i) => i.key === open);
  const rowEnd = at < 0 ? -1 : Math.min(items.length - 1, Math.floor(at / COLS) * COLS + COLS - 1);
  return (
    <div ref={gridRef} className="grid grid-cols-3 gap-2">
      {items.map((it, i) => {
        const on = it.key === open, has = it.colors.length > 0;
        return (
          <Fragment key={it.key}>
            <button type="button" aria-expanded={on} aria-controls={`capo-${it.key}`} onClick={() => onOpen(on ? null : it.key)}
              className={`relative min-w-0 min-h-[108px] flex flex-col items-center justify-start gap-1 px-1 pt-3 pb-5 rounded-2xl border bg-white transition-all active:scale-95 ${
                on ? TILE_ON : has || it.none ? "border-gray-300" : "border-dashed border-gray-300"}`}>
              <span className="text-2xl leading-none inline-flex items-center h-11" aria-hidden="true">{icoNode(it.icon)}</span>
              <span className="w-full text-center text-xs font-bold text-gray-900 leading-tight">{it.label}</span>
              <span className={`w-full flex items-center justify-center gap-1 text-[11px] leading-tight ${it.suggested ? "text-emerald-700" : has ? "text-gray-700" : "text-gray-500"}`}>
                {has && <MultiDot colors={it.colors} className="w-3.5 h-3.5" />}
                <span className="min-w-0 text-center">{has ? ALL_COLORS[it.colors[0]]?.label + (it.colors.length > 1 ? ` +${it.colors.length - 1}` : "") : it.status}</span>
              </span>
              <ChevronDown aria-hidden="true" className={`absolute bottom-1 w-4 h-4 text-gray-400 transition-transform ${on ? "rotate-180" : ""}`} />
            </button>
            {i === (rowEnd >= 0 ? rowEnd : -1) && (
              <AnimatePresence mode="wait" initial>
                <motion.div key={open} id={`capo-${open}`} className="col-span-3 overflow-hidden"
                  initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} transition={{ duration: 0.22, ease: "easeOut" }}>
                  <div className="rounded-2xl border-2 border-gray-900 bg-white p-4 space-y-4" onClickCapture={onPanelClick}>
                    <div className="flex items-center gap-2">
                      <span className="text-xl leading-none" aria-hidden="true">{icoNode(items[at].icon)}</span>
                      <h4 className="flex-1 font-bold text-gray-900">{items[at].label}</h4>
                      <button type="button" aria-label="Chiudi" onClick={() => onOpen(null)}
                        className="w-11 h-11 -m-2 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100"><X className="w-5 h-5" /></button>
                    </div>
                    {renderPanel(open)}
                    <button ref={doneRef} type="button" onClick={() => { setNudge(false); onOpen(null); if (onDone) onDone(); else scrollToEl(() => gridRef.current, 120); }}
                      className={`w-full min-h-[52px] rounded-full bg-gray-900 text-white text-base font-semibold active:scale-[0.98] transition-all duration-300 ${nudge ? "ring-4 ring-emerald-400 scale-[1.03]" : ""}`}>Fatto</button>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
