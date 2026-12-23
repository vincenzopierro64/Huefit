import { useEffect, useRef, useState } from "react";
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
const EASE = [0.4, 0, 0.2, 1];
// Porta la famiglia aperta al centro della parte visibile dello schermo (tra l'intestazione e le barre in basso);
// se è più alta dello spazio, la allinea in alto.
function center(el) {
  if (!el) return;
  const head = [...document.querySelectorAll("header")].reduce((t, h) => { const r = h.getBoundingClientRect(); return r.height && getComputedStyle(h).position === "fixed" ? Math.max(t, r.bottom) : t; }, 0);
  const bars = [...document.querySelectorAll(".fixed.bottom-0, .fixed.bottom-16")].reduce((t, b) => Math.max(t, window.innerHeight - b.getBoundingClientRect().top), 0);
  const top = Math.max(0, head), bottom = window.innerHeight - bars, room = bottom - top;
  const r = el.getBoundingClientRect();
  const want = r.height >= room ? top + 8 : top + (room - r.height) / 2;
  const y = Math.max(0, window.scrollY + r.top - want);
  if (Math.abs(y - window.scrollY) > 4) window.scrollTo({ top: y, behavior: "smooth" });
}
const famOf = (c) => { const g = group(c); return FAMILIES.some(([k]) => k === g) ? g : "altro"; };

const SLOT = 58;   // larghezza di un colore rapido (cerchio + nome)
const MORE = 66;   // larghezza del pulsante "Vedi altri"

function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

function Family({ f, on, onToggle, isOn, onPick, size }) {
  const [rowRef, w] = useWidth();
  const boxRef = useRef(null);
  const fitsAll = w > 0 && f.cols.length * SLOT <= w;
  const n = !w ? 0 : fitsAll ? f.cols.length : Math.max(1, Math.floor((w - MORE) / SLOT));
  // i colori rapidi: i primi che entrano; se quello scelto è tra gli altri, prende l'ultimo posto
  let quick = f.cols.slice(0, n);
  const selHidden = f.cols.slice(n).find(isOn);
  if (selHidden && quick.length) quick = [...quick.slice(0, -1), selHidden];
  const rest = f.cols.filter((c) => !quick.includes(c));
  const sel = f.cols.filter(isOn);
  return (
    <div ref={boxRef} className={`rounded-2xl border bg-white transition-colors duration-300 ${on ? "border-gray-900" : "border-gray-200"}`}>
      <div className="flex items-baseline gap-2 px-3 pt-2.5">
        <span className="text-sm font-bold text-gray-900 leading-tight">{f.title}</span>
        {sel.length > 0
          ? <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 truncate"><Check className="w-3.5 h-3.5 shrink-0 self-center" />{sel.map((c) => ALL_COLORS[c]?.label).join(", ")}</span>
          : <span className="text-xs text-gray-500">{f.cols.length === 1 ? "1 colore" : `${f.cols.length} colori`}</span>}
      </div>
      <div ref={rowRef} className="flex items-start px-1 pt-2.5 pb-1.5">
        {quick.map((c) => (
          <div key={c} className="shrink-0 flex justify-center" style={{ width: SLOT }}>
            <ColorSwatch colorKey={c} size="sm" selected={isOn(c)} onClick={() => onPick(c)} />
          </div>
        ))}
        {rest.length > 0 && (
          <button type="button" aria-expanded={on} onClick={onToggle}
            className="ml-auto shrink-0 flex flex-col items-center gap-1.5 text-gray-600" style={{ width: MORE }}>
            <span className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-colors duration-300 ${on ? "border-gray-900 bg-gray-900 text-snow" : "border-gray-300 bg-gray-50"}`}>
              <ChevronDown aria-hidden="true" className={`w-5 h-5 transition-transform duration-300 ${on ? "rotate-180" : ""}`} />
            </span>
            <span className="text-[10px] font-semibold leading-tight text-center">{on ? "Chiudi" : `Altri ${rest.length}`}</span>
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {on && rest.length > 0 && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ height: { duration: 0.32, ease: EASE }, opacity: { duration: 0.22, ease: "linear" } }} className="overflow-hidden"
            onAnimationComplete={(def) => { if (def?.height === "auto") center(boxRef.current); }}>
            {/* margine interno: l'anello del colore scelto non viene tagliato */}
            {/* stessa misura e stessa colonna dei colori rapidi: i cerchi sono tutti uguali e allineati */}
            <div className="flex flex-wrap gap-y-2.5 px-1 pt-2.5 pb-3 border-t border-gray-100">
              {rest.map((c) => (
                <div key={c} className="shrink-0 flex justify-center" style={{ width: SLOT }}>
                  <ColorSwatch colorKey={c} size="sm" selected={isOn(c)} onClick={() => onPick(c)} />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Ogni famiglia mostra in alto il nome e sotto i colori rapidi che entrano nella riga;
// "Altri N" apre a fisarmonica i colori rimasti. Resta aperta una famiglia alla volta.
export default function ColorFamilies({ list, isOn, onPick, size = "sm" }) {
  const fams = FAMILIES.map(([key, title]) => ({ key, title, cols: list.filter((c) => famOf(c) === key) })).filter((f) => f.cols.length);
  const [open, setOpen] = useState(null);
  return (
    <div className="space-y-2">
      {fams.map((f) => <Family key={f.key} f={f} on={open === f.key} onToggle={() => setOpen(open === f.key ? null : f.key)} isOn={isOn} onPick={onPick} size={size} />)}
    </div>
  );
}
