import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import ColorSwatch from "./ColorSwatch";
import { ALL_COLORS } from "./colorEngine";
import { group } from "@/engine/style";

// Colori divisi per famiglia, a fisarmonica: si vede il colore principale di ogni famiglia e,
// toccandola, si aprono i suoi colori. Resta aperta una famiglia alla volta.
const FAMILIES = [
  ["bianchi", "Bianchi e chiari", "bianco"], ["grigi", "Grigi e neri", "grigio"], ["blu", "Blu e azzurri", "blu"],
  ["terra", "Beige e marroni", "marrone"], ["verdi", "Verdi", "verde_bosco"], ["rossi", "Rossi", "rosso"],
  ["rosa", "Rosa", "rosa"], ["viola", "Viola", "viola"], ["caldi", "Gialli e arancioni", "giallo_oro"], ["altro", "Altri", null],
];
const famOf = (c) => { const g = group(c); return FAMILIES.some(([k]) => k === g) ? g : "altro"; };

export default function ColorFamilies({ list, isOn, onPick, size = "sm" }) {
  const fams = FAMILIES.map(([key, title, main]) => {
    const cols = list.filter((c) => famOf(c) === key);
    return { key, title, cols, main: ALL_COLORS[main] ? main : cols[0] };
  }).filter((f) => f.cols.length);
  const withSel = fams.find((f) => f.cols.some(isOn));
  const [open, setOpen] = useState(() => (fams.length === 1 ? fams[0].key : withSel?.key ?? null));
  return (
    <div className="space-y-2">
      {fams.map((f) => {
        const on = open === f.key;
        const sel = f.cols.filter(isOn);
        return (
          <div key={f.key} className={`rounded-2xl border bg-white transition-colors ${on ? "border-gray-900" : "border-gray-200"}`}>
            <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : f.key)}
              className="w-full min-h-[56px] flex items-center gap-3 px-3 py-2 text-left">
              <span className="w-10 h-10 rounded-full shrink-0 shadow-sm ring-1 ring-black/10" style={{ backgroundColor: ALL_COLORS[f.main]?.hex }} aria-hidden="true" />
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-bold text-gray-900 leading-tight">{f.title}</span>
                {sel.length > 0
                  ? <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 truncate"><Check className="w-3.5 h-3.5 shrink-0" />{sel.map((c) => ALL_COLORS[c]?.label).join(", ")}</span>
                  : <span className="block text-xs text-gray-500">{f.cols.length === 1 ? "1 colore" : `${f.cols.length} colori`}</span>}
              </span>
              <ChevronDown aria-hidden="true" className={`w-5 h-5 text-gray-500 shrink-0 transition-transform ${on ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }} className="overflow-hidden">
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-x-1 gap-y-3 justify-items-center px-2 pt-1 pb-3">
                    {f.cols.map((c) => <ColorSwatch key={c} colorKey={c} size={size} selected={isOn(c)} onClick={() => onPick(c)} />)}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
