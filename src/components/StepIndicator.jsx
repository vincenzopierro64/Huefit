import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { Ico, icoNode } from "@/components/Ico";

const HINT_KEY = "huefit_hint_modifica";

// Avanzamento a segmenti: sotto ogni segmento c'è la scelta fatta in quel passo
// (toccabile per tornarci); sotto il segmento attuale il nome del passo; sotto i successivi il loro nome in grigio.
export default function StepIndicator({ steps, currentStep, onJump }) {
  // Suggerimento mostrato una sola volta, alla prima scelta toccabile
  const anyDone = steps.some((st, i) => i !== currentStep && st.summary);
  const [hint, setHint] = useState(false);
  useEffect(() => {
    if (!anyDone) return;
    let seen = true;
    try { seen = localStorage.getItem(HINT_KEY) === "1"; } catch { /* ignore */ }
    if (seen) return;
    setHint(true);
    try { localStorage.setItem(HINT_KEY, "1"); } catch { /* ignore */ }
    const t = setTimeout(() => setHint(false), 5000);
    return () => clearTimeout(t);
  }, [anyDone]);
  return (
    <nav aria-label="Avanzamento" className={cn("relative w-full px-1 transition-[margin]", hint ? "mb-14" : "mb-8")} onClick={() => hint && setHint(false)}>
      <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((st, i) => {
          const here = i === currentStep;
          const done = !here && !!st.summary;
          const reachable = steps.slice(0, i).every((x) => x.summary);
          return (
            <li key={st.key} aria-current={here ? "step" : undefined} className="min-w-0">
              {/* il segmento prende il colore della scelta fatta in quel passo */}
              <div className={cn("rounded-full transition-all duration-300", here ? "h-2.5 ring-2 ring-offset-1 ring-gray-900" : "h-2",
                  !st.color && (here ? "bg-gray-400" : i < currentStep ? "bg-gray-900" : "bg-gray-200"))}
                style={st.color && st.summary ? { background: st.color, boxShadow: "inset 0 0 0 1px rgba(0,0,0,.12)" } : undefined} />
              {done ? (
                <button type="button" disabled={!reachable} onClick={() => { setHint(false); onJump?.(st.key); }}
                  aria-label={`${st.label}: ${st.summary.replace("\n", " e ")}. Tocca per modificare`}
                  className="relative mt-1.5 w-full min-h-[50px] flex flex-col items-center justify-center gap-0.5 rounded-lg border border-gray-200 bg-white shadow-sm px-0.5 pt-1.5 pb-1 text-[10.5px] leading-tight text-gray-700 transition active:scale-95 active:bg-gray-100 hover:border-gray-400 disabled:opacity-50">
                  <Pencil className="absolute -top-1.5 -right-1.5 w-4 h-4 p-[3px] rounded-full bg-white border border-gray-200 text-gray-500" aria-hidden="true" />
                  {st.icon && !st.dots?.length && <span className="text-sm leading-none" aria-hidden="true">{icoNode(st.icon, { size: "1.3em" })}</span>}
                  {st.dots?.length > 0 && (
                    <span className="flex gap-0.5">
                      {st.dots.map((hex, j) => <span key={j} className="w-2.5 h-2.5 rounded-full border border-black/10" style={{ backgroundColor: hex }} />)}
                    </span>
                  )}
                  <FitText text={st.summary} />
                </button>
              ) : (
                <p className={cn("mt-1.5 -mx-1 text-center text-[10.5px] tracking-tight leading-tight [overflow-wrap:normal]",
                  here ? "font-bold text-gray-900" : "text-gray-400")}>{st.label}</p>
              )}
            </li>
          );
        })}
      </ol>
      {hint && (
        <div role="status" className="absolute left-1/2 -translate-x-1/2 top-full mt-1 z-20 whitespace-nowrap rounded-full bg-gray-900 text-white text-xs font-medium px-3 py-1.5 shadow-lg">
          <Ico e="✏️" /> Tocca una scelta per modificarla
        </div>
      )}
    </nav>
  );
}

// Testo che resta sempre dentro il riquadro: se una parola è più larga, il carattere si rimpicciolisce quanto serve
function FitText({ text }) {
  const ref = useRef(null);
  const [size, setSize] = useState(10.5);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.fontSize = "10.5px";
      let fs = 10.5;
      while (fs > 7 && el.scrollWidth > el.clientWidth + 0.5) { fs -= 0.5; el.style.fontSize = fs + "px"; }
      setSize(fs);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);
  return (
    <span ref={ref} style={{ fontSize: size }}
      className="block w-full overflow-hidden text-center whitespace-pre-line [overflow-wrap:normal] tracking-tight">{text}</span>
  );
}
