import { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import ChoiceGroup from "@/components/ChoiceGroup";
import { Ico, icoNode } from "@/components/Ico";
import { ALL_COLORS } from "@/components/colorEngine";
import { shoeIcon } from "@/components/StyleIcons";
import { gapSteps } from "@/engine/suggest";

const OCC = [{ key: "casual", label: "👕 Casual" }, { key: "semiformale", label: "💼 Business" }, { key: "formale", label: "🎩 Formale" }];
const iconOf = (it) => (it.piece === "shoes" ? shoeIcon(it.sub, "👞") : icoNode({ top: it.sub === "tshirt" ? "👕" : "👔", bottom: it.sub === "gonna" ? "skirt" : "👖", jacket: "🧥", dress: "👗" }[it.piece]));
const NEED = { top: "una maglietta o una camicia", bottom: "un pantalone o una gonna", shoes: "un paio di scarpe" };
const NEED_M = { ...NEED, bottom: "un pantalone" };

/** "Cosa mi manca?": quale capo nuovo sblocca più abbinamenti con quelli che hai già */
export default function GapFinder({ items, gender, nameOf, onAdd }) {
  const [open, setOpen] = useState(false);
  const [occasion, setOccasion] = useState("casual");
  const [res, setRes] = useState(null);
  const [pct, setPct] = useState(0);
  const box = useRef(null);

  // il calcolo va avanti a piccoli passi: la pagina resta fluida anche con tanti capi
  useEffect(() => {
    if (!open) return undefined;
    setRes(null); setPct(0);
    const g = gapSteps(items, { gender, occasion });
    let timer, stop = false;
    const tick = () => {
      const t0 = performance.now();
      while (!stop && performance.now() - t0 < 24) {
        const r = g.next();
        if (r.done) { setRes(r.value); return; }
        setPct(r.value);
      }
      if (!stop) timer = setTimeout(tick, 0);
    };
    timer = setTimeout(tick, 340); // dopo l'apertura morbida del riquadro
    return () => { stop = true; clearTimeout(timer); };
  }, [open, items, gender, occasion]);

  const label = (c) => ALL_COLORS[c]?.label;
  return (
    <section ref={box} className="bg-white rounded-2xl border border-gray-100 shadow-sm">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="w-full min-h-[72px] flex items-center gap-3 p-4 text-left">
        <Ico e="💡" size="2.6rem" className="shrink-0" />
        <span className="flex-1 min-w-0">
          <span className="block text-base font-bold text-gray-900 leading-tight">Cosa mi manca?</span>
          <span className="block text-xs text-gray-500 leading-snug mt-0.5">Il capo nuovo che ti dà più outfit con quelli che hai già</span>
        </span>
        <ChevronDown aria-hidden="true" className={`w-5 h-5 text-gray-500 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ height: { duration: 0.32, ease: [0.4, 0, 0.2, 1] }, opacity: { duration: 0.22, ease: "linear" } }} className="overflow-hidden">
            <div className="px-4 pb-4 space-y-4">
              <ChoiceGroup label="Per quale occasione?" value={occasion} onChange={setOccasion} options={OCC} />
              {!res && (
                <p className="flex items-center gap-2 text-sm text-gray-600 py-3" role="status">
                  <Loader2 className="w-4 h-4 animate-spin" /> Provo i nuovi capi con il tuo guardaroba… {Math.round(pct * 100)}%
                </p>
              )}
              {res && (
                <>
                  <p className="text-sm text-gray-700">
                    {res.now === 0 ? "Oggi con i tuoi capi non hai ancora abbinamenti completi per questa occasione." : res.now === 1 ? "Oggi hai 1 abbinamento per questa occasione." : `Oggi hai ${res.now} abbinamenti per questa occasione.`}
                  </p>
                  {res.tips.length === 0 && (
                    <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">
                      {res.need.length > 0
                        ? `Per iniziare ti servono, adatti a questa occasione: ${res.need.map((p) => (gender === "uomo" ? NEED_M : NEED)[p]).join(", ")}.`
                        : "Qui sei già a posto: nessun capo singolo aggiunge altri abbinamenti."}
                    </p>
                  )}
                  <ul className="space-y-2">
                    {res.tips.map((t, i) => (
                      <li key={t.item.piece + (t.item.sub || "")} className={`rounded-2xl border p-3 ${i === 0 ? "border-emerald-300 bg-emerald-50" : "border-gray-200 bg-white"}`}>
                        <div className="flex items-center gap-3">
                          <span className="relative shrink-0 w-12 h-12 flex items-center justify-center text-2xl" aria-hidden="true">
                            {iconOf(t.item)}
                            <span className="absolute -right-1 -bottom-1 w-5 h-5 rounded-full border-2 border-snow shadow-sm" style={{ backgroundColor: ALL_COLORS[t.color]?.hex }} />
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block font-bold text-gray-900 leading-tight">{nameOf(t.item)} · {label(t.color)}</span>
                            <span className="block text-sm font-semibold text-emerald-700 leading-snug">
                              {t.item.piece === "jacket" ? (t.count === 1 ? "completa 1 abbinamento" : `completa ${t.count} abbinamenti`) : t.count === 1 ? "+1 abbinamento" : `+${t.count} abbinamenti`}
                            </span>
                          </span>
                          <button type="button" aria-label="Aggiungi al guardaroba" onClick={() => onAdd(t.item)}
                            className="shrink-0 w-11 h-11 rounded-full bg-gray-900 text-white flex items-center justify-center active:scale-95 transition-transform"><Plus className="w-5 h-5" /></button>
                        </div>
                        <p className="mt-2 text-xs text-gray-600 leading-snug">Per esempio con: {t.example.map((it) => `${nameOf(it)} ${it.colors.map(label).join(" + ")}`).join(", ")}.</p>
                        {t.others.length > 0 && (
                          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-600">
                            <span>Quasi uguale in:</span>
                            {t.others.map((c) => <span key={c} className="inline-flex items-center gap-1 font-semibold text-gray-800"><span className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ backgroundColor: ALL_COLORS[c]?.hex }} aria-hidden="true" />{label(c)}</span>)}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                  {res.tips.length > 0 && <p className="text-xs text-gray-500">Se lo compri, tocca + per metterlo nel guardaroba.</p>}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
