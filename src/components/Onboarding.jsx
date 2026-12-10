import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ButtonMark, Wordmark } from "./Logo";
import { ALL_COLORS } from "./colorEngine";
import { MultiDot } from "./AccessoryResult";
import OutfitAvatar3D, { hasWebGL } from "./OutfitAvatar3D";

export const GUIDE_KEY = "huefit_guida_vista_v1";
export const guideSeen = () => { try { return localStorage.getItem(GUIDE_KEY) === "1"; } catch { return true; } };
export const openGuide = () => window.dispatchEvent(new CustomEvent("huefit-guide"));
const AUTO_MS = 5500;

const hex = (k) => ALL_COLORS[k]?.hex || "#ccc";

// ── Le scene animate (fatte con i veri elementi dell'app) ──
function SceneWelcome() {
  return (
    <div className="flex flex-col items-center gap-5">
      <motion.div initial={{ scale: 0.3, rotate: -180, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 120, damping: 12 }}>
        <ButtonMark size={120} />
      </motion.div>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}><Wordmark size={44} /></motion.div>
    </div>
  );
}

function SceneManual() {
  const all = ["bianco", "azzurro", "blu_navy", "grigio", "beige", "rosso", "verde_lime", "arancione", "ciclamino", "nero"];
  const ok = new Set(["blu_navy", "grigio", "beige", "nero"]);
  const [phase, setPhase] = useState(0);
  useEffect(() => { const t = [setTimeout(() => setPhase(1), 900), setTimeout(() => setPhase(2), 2000), setTimeout(() => setPhase(3), 3200)]; return () => t.forEach(clearTimeout); }, []);
  return (
    <div className="w-full max-w-xs space-y-4">
      <div className="flex items-center gap-3 bg-white rounded-2xl p-3 shadow-sm border border-gray-100">
        <motion.span className="w-10 h-10 rounded-full border border-gray-200" animate={{ scale: phase >= 1 ? [1, 1.25, 1] : 1 }} style={{ background: hex("bianco") }} />
        <div className="text-left"><p className="text-[10px] uppercase tracking-wider text-gray-400">Camicia</p><p className="font-semibold text-gray-800">{phase >= 1 ? "Bianco" : "Scegli il colore"}</p></div>
      </div>
      <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100">
        <p className="text-[10px] uppercase tracking-wider text-gray-400 text-left mb-2">Pantalone · colori abbinabili</p>
        <div className="grid grid-cols-5 gap-2 justify-items-center">
          {all.map((c) => {
            const gone = phase >= 2 && !ok.has(c);
            const pick = phase >= 3 && c === "blu_navy";
            return (
              <motion.span key={c} className="w-9 h-9 rounded-full border border-gray-200" style={{ background: hex(c) }}
                animate={{ opacity: gone ? 0.12 : 1, scale: pick ? 1.15 : gone ? 0.8 : 1, boxShadow: pick ? "0 0 0 3px #fff, 0 0 0 5px #111827" : "0 0 0 0 #0000" }} transition={{ duration: 0.4 }} />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SceneWardrobe() {
  const rows = [["👔 Camicia", ["bianco"]], ["👖 Pantalone", ["blu_navy"]], ["🧥 Giacca", ["cammello"]], ["👕 T-shirt", ["verde_bosco", "rosso", "bianco"]], ["👞 Mocassini", ["marrone"]]];
  return (
    <div className="w-full max-w-xs bg-white rounded-2xl p-3 shadow-sm border border-gray-100 divide-y divide-gray-100">
      {rows.map(([name, cols], i) => (
        <motion.div key={name} className="flex items-center gap-3 py-2" initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.45 }}>
          <MultiDot colors={cols} className="w-8 h-8" />
          <span className="text-sm font-semibold text-gray-800 text-left flex-1">{name} · {cols.map((c) => ALL_COLORS[c]?.label).join(" + ")}</span>
          <span className="text-[10px] text-gray-400">Tutto l'anno</span>
        </motion.div>
      ))}
    </div>
  );
}

const LOOKS = [
  { top_color: "bianco", pants_color: "blu_navy", jacket_color: "cammello", shoes_color: "marrone", belt_color: "marrone" },
  { top_color: "azzurro", pants_color: "grigio_scuro", jacket_color: "blu_navy", shoes_color: "nero", belt_color: "nero" },
  { top_color: "verde_bosco", top_color2: "rosso", top_color3: "bianco", pants_color: "grigio_scuro", jacket_color: "grigio_scuro", shoes_color: "marrone", belt_color: "marrone" },
];
function SceneSuggest() {
  const gl = useMemo(() => hasWebGL(), []);
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % LOOKS.length), 1700); return () => clearInterval(t); }, []);
  const look = LOOKS[i];
  return (
    <div className="w-full max-w-xs">
      {gl ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <OutfitAvatar3D view="front" height={230} outfit={look} gender="uomo" options={{ topType: "shirt", topSleeves: "long", jacketOpen: true, pantsLength: "long", shoeType: "mocassini", shoesStyle: "closed", heelType: "flat", hatStyle: "fedora", topFit: "regolare", bottomFit: "regolare", jacketFit: "regolare" }} />
        </div>
      ) : (
        <div className="flex justify-center gap-2 py-8">{Object.values(look).filter(Boolean).slice(0, 5).map((c, k) => <span key={k} className="w-10 h-10 rounded-full border border-gray-200" style={{ background: hex(c) }} />)}</div>
      )}
      <div className="mt-3 flex items-center justify-center gap-2 text-xs">
        <span className="px-3 py-1.5 rounded-full bg-gray-900 text-white font-semibold">✨ Suggerimento {i + 1}</span>
        <motion.span key={i} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 font-semibold">Non disponibile</motion.span>
      </div>
    </div>
  );
}

function SceneStart() {
  return (
    <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="rounded-2xl bg-gray-900 text-white p-4 flex flex-col items-center gap-1"><span className="text-3xl">✨</span><span className="text-sm font-bold">Suggeriscimi</span></motion.div>
      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }} className="rounded-2xl bg-white border-2 border-gray-200 p-4 flex flex-col items-center gap-1"><span className="text-3xl">🎨</span><span className="text-sm font-bold text-gray-800">Manuale</span></motion.div>
    </div>
  );
}

const SLIDES = [
  { scene: SceneWelcome, title: "Benvenuto in HueFit", text: "Abbina i colori dei tuoi vestiti come farebbe un sarto, seguendo le regole classiche dello stile italiano e inglese." },
  { scene: SceneManual, title: "Combinazione manuale", text: "Scegli un capo e il suo colore: per gli altri capi ti propongo solo i colori che ci stanno bene. Poi vedi tutto sull'avatar." },
  { scene: SceneWardrobe, title: "Il tuo guardaroba", text: "Aggiungi i capi che hai davvero: tipo, colori (anche bicolore e tricolore), vestibilità e stagioni." },
  { scene: SceneSuggest, title: "Suggeriscimi un outfit", text: "Scelgo io dal tuo guardaroba secondo occasione, stagione e tipologia di colori. Un capo è da lavare? Tocca «Non disponibile» e lo sostituisco." },
  { scene: SceneStart, title: "Si parte!", text: "Dalla schermata iniziale scegli il percorso. Questa guida la ritrovi sempre in «Come funziona»." },
];

export default function Onboarding() {
  const [open, setOpen] = useState(() => !guideSeen());
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [auto, setAuto] = useState(true);
  const timer = useRef(null);
  useEffect(() => {
    const on = () => { setI(0); setAuto(true); setOpen(true); };
    window.addEventListener("huefit-guide", on);
    return () => window.removeEventListener("huefit-guide", on);
  }, []);
  const close = () => { try { localStorage.setItem(GUIDE_KEY, "1"); } catch { /* */ } setOpen(false); };
  const go = (n, user = true) => { if (user) setAuto(false); if (n >= SLIDES.length) return close(); if (n < 0) return; setDir(n > i ? 1 : -1); setI(n); };
  useEffect(() => {
    if (!open || !auto || i >= SLIDES.length - 1) return;
    timer.current = setTimeout(() => go(i + 1, false), AUTO_MS);
    return () => clearTimeout(timer.current);
  }, [i, open, auto]);
  if (!open) return null;
  const S = SLIDES[i], Scene = S.scene, last = i === SLIDES.length - 1;
  return (
    <div className="fixed inset-0 z-[80] bg-[#FAFAF9] flex flex-col" role="dialog" aria-modal="true" aria-label="Guida di HueFit"
      style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="flex items-center justify-between px-4 h-14">
        <span className="text-xs font-semibold text-gray-400">{i + 1} di {SLIDES.length}</span>
        {!last && <button type="button" onClick={close} className="min-h-[44px] px-3 rounded-full text-sm font-semibold text-gray-500 hover:bg-gray-100">Salta</button>}
      </div>
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={i} className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-6 select-none"
          custom={dir} initial={{ x: dir * 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -dir * 80, opacity: 0 }} transition={{ duration: 0.25 }}
          drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.3}
          onDragEnd={(_, info) => { if (info.offset.x < -60) go(i + 1); else if (info.offset.x > 60) go(i - 1); }}>
          <div className="min-h-[280px] w-full flex items-center justify-center"><Scene /></div>
          <div className="max-w-sm space-y-2">
            <h2 className="text-2xl font-bold text-gray-900">{S.title}</h2>
            <p className="text-sm text-gray-500 leading-relaxed">{S.text}</p>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="flex justify-center gap-2 pb-4" role="tablist" aria-label="Schede della guida">
        {SLIDES.map((_, k) => (
          <button key={k} type="button" aria-label={`Scheda ${k + 1}`} aria-selected={k === i} onClick={() => go(k)}
            className="h-6 flex items-center"><span className={`block h-2 rounded-full transition-all ${k === i ? "w-6 bg-gray-900" : "w-2 bg-gray-300"}`} /></button>
        ))}
      </div>
      {/* Stessa barra in basso del resto dell'app: Indietro a sinistra, azione a destra */}
      <div className="border-t border-gray-100 bg-white/95">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {i > 0 ? <button type="button" onClick={() => go(i - 1)} className="min-h-[44px] px-3 -ml-3 rounded-full text-sm font-medium text-gray-600 hover:bg-gray-100">← Indietro</button> : <span />}
          <button type="button" onClick={() => go(i + 1)}
            className="flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-gray-900 text-white text-sm font-semibold shadow-md active:scale-95">
            {last ? "Inizia" : "Avanti"} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {auto && !last && (
          <div className="h-1 bg-gray-100"><motion.div key={i} className="h-full bg-gray-900" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: AUTO_MS / 1000, ease: "linear" }} /></div>
        )}
      </div>
    </div>
  );
}
