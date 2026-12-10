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
const AUTO_MS = 9000;      // scheda normale
const FLOW_MS = 11000;     // schede con il flusso animato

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

// ── Flusso reale della combinazione manuale, in un piccolo telefono ──
const useSteps = (times) => {
  const [n, setN] = useState(0);
  useEffect(() => { const t = times.map((ms, k) => setTimeout(() => setN(k + 1), ms)); return () => t.forEach(clearTimeout); }, []);
  return n;
};
const SEGS = [["Uomo", "#3b82f6"], ["Diurno", "#f59e0b"], ["Casual", "#14b8a6"], ["Capi", "#6b7280"], ["Bianco", "#e5e7eb"], ["Navy", "#1f2a44"]];
function Phone({ done, current, children }) {
  return (
    <div className="w-[248px] rounded-[30px] border-[5px] border-gray-900 bg-[#FAFAF9] shadow-xl overflow-hidden text-left">
      <div className="h-5 flex justify-center items-center"><span className="w-14 h-1.5 rounded-full bg-gray-900" /></div>
      <div className="px-3 pb-1 flex gap-1">
        {SEGS.map(([, c], k) => (
          <motion.span key={k} className="h-1.5 flex-1 rounded-full" animate={{ backgroundColor: k < done ? c : "#e5e7eb", outlineColor: "#111827" }}
            style={{ outline: k === current ? "1.5px solid #111827" : "none", outlineOffset: 1 }} />
        ))}
      </div>
      <div className="px-3 pt-2 pb-4 min-h-[250px]">{children}</div>
    </div>
  );
}
function Tap({ show }) {
  return <AnimatePresence>{show && <motion.span initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
    className="absolute -right-1 -bottom-2 text-xl pointer-events-none drop-shadow" aria-hidden="true">👆</motion.span>}</AnimatePresence>;
}
function Opt({ label, on, tap, small }) {
  return (
    <div className={`relative rounded-xl border-2 ${small ? "py-1.5 px-2 text-[11px]" : "py-2 px-3 text-xs"} font-semibold transition-colors ${on ? "border-gray-900 bg-gray-900 text-white" : "border-gray-200 bg-white text-gray-700"}`}>
      {label}<Tap show={tap} />
    </div>
  );
}
function SceneFlow1() {
  // 0 genere · 1 tap uomo · 2 fascia · 3 tap · 4 occasione · 5 tap · 6 capi · 7 tap camicia · 8 tap pantalone · 9 avanti
  const n = useSteps([900, 1700, 2600, 3400, 4300, 5100, 6000, 6900, 7800]);
  const screen = n < 2 ? 0 : n < 4 ? 1 : n < 6 ? 2 : 3;
  const S = [
    { t: "Sei uomo o donna?", o: ["👔 Uomo", "👗 Donna"], pick: [0] },
    { t: "Quando indosserai l'outfit?", o: ["☀️ Diurno", "🌙 Serale", "🌅 Versatile"], pick: [0] },
    { t: "Per quale occasione?", o: ["🎩 Formale", "👔 Semiformale", "👕 Casual"], pick: [2] },
    { t: "Scegli 2 capi da cui partire", o: ["👔 Maglia/Camicia", "👖 Pantalone", "👞 Scarpe", "🧥 Giacca"], pick: [0, 1] },
  ][screen];
  const tapped = (k) => screen < 3 ? n === screen * 2 + 1 && k === S.pick[0] : (n === 7 && k === 0) || (n === 8 && k === 1);
  const sel = (k) => screen < 3 ? n >= screen * 2 + 1 && S.pick.includes(k) : (n >= 7 && k === 0) || (n >= 8 && k === 1);
  return (
    <Phone done={Math.min(screen + (n % 2 && screen < 3 ? 1 : 0), 4)} current={screen}>
      <AnimatePresence mode="wait">
        <motion.div key={screen} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.25 }} className="space-y-2">
          <p className="text-sm font-bold text-gray-900 text-center mb-3">{S.t}</p>
          <div className={screen === 3 ? "grid grid-cols-2 gap-2" : "space-y-2"}>
            {S.o.map((o, k) => <Opt key={o} label={o} on={sel(k)} tap={tapped(k)} />)}
          </div>
          {screen === 3 && n >= 9 && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] text-center text-gray-500 pt-2">Avanti → ora i colori</motion.p>}
        </motion.div>
      </AnimatePresence>
    </Phone>
  );
}
function SceneFlow2() {
  // 0 colore camicia · 1 tap bianco · 2 colore pantalone (filtrato) · 3 tap navy · 4 risultato · 5.. capi aggiunti dall'app
  const n = useSteps([1000, 2000, 3300, 4300, 5200, 5900, 6600, 7300]);
  const shirt = ["bianco", "azzurro", "rosa_pastello", "grigio", "nero", "rosso", "giallo_pastello", "verde_salvia"];
  const pants = ["blu_navy", "grigio_scuro", "beige", "jeans", "nero", "rosso", "verde_lime", "arancione"];
  const okP = new Set(["blu_navy", "grigio_scuro", "beige", "jeans", "nero"]);
  const screen = n < 2 ? 0 : n < 4 ? 1 : 2;
  const grid = (list, target, faded, picked, tap) => (
    <div className="grid grid-cols-4 gap-2 justify-items-center">
      {list.map((c) => (
        <span key={c} className="relative">
          <motion.span className="block w-9 h-9 rounded-full border border-gray-200" style={{ background: hex(c) }}
            animate={{ opacity: faded && !faded.has(c) ? 0.12 : 1, boxShadow: picked && c === target ? "0 0 0 2px #fff, 0 0 0 4px #111827" : "0 0 0 0 #0000" }} />
          <Tap show={tap && c === target} />
        </span>
      ))}
    </div>
  );
  const result = [["👔 Maglia/Camicia", "bianco", "tua"], ["👖 Pantalone", "blu_navy", "tua"], ["🪢 Cintura", "marrone", "app"], ["🧦 Calzini", "blu_navy", "app"], ["👞 Scarpe", "marrone", "app"]];
  return (
    <Phone done={screen === 0 ? (n >= 1 ? 5 : 4) : screen === 1 ? (n >= 3 ? 6 : 5) : 6} current={screen === 2 ? -1 : 4 + screen}>
      <AnimatePresence mode="wait">
        <motion.div key={screen} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.25 }}>
          {screen === 0 && <><p className="text-sm font-bold text-gray-900 text-center mb-3">Maglia/Camicia: che colore?</p>{grid(shirt, "bianco", null, n >= 1, n === 1)}</>}
          {screen === 1 && <><p className="text-sm font-bold text-gray-900 text-center">Pantalone</p><p className="text-[11px] text-gray-500 text-center mb-3">solo i colori abbinabili a <b>Bianco</b></p>{grid(pants, "blu_navy", okP, n >= 3, n === 3)}</>}
          {screen === 2 && (
            <div>
              <p className="text-sm font-bold text-gray-900 text-center mb-2">Ecco il tuo outfit! 🎨</p>
              {result.map(([name, c, who], k) => (
                <motion.div key={name} initial={{ opacity: 0, x: 20 }} animate={{ opacity: n >= 4 + Math.max(0, k - 1) ? 1 : 0, x: n >= 4 + Math.max(0, k - 1) ? 0 : 20 }}
                  className="flex items-center gap-2 py-1">
                  <span className="w-6 h-6 rounded-full border border-gray-200" style={{ background: hex(c) }} />
                  <span className="flex-1 text-[11px] font-semibold text-gray-800">{name} · {ALL_COLORS[c]?.label}</span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded ${who === "tua" ? "bg-gray-900 text-white" : "bg-emerald-50 text-emerald-700"}`}>{who === "tua" ? "scelto da te" : "proposto"}</span>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </Phone>
  );
}

function SceneRefine() {
  const [phase, setPhase] = useState(0);
  useEffect(() => { const t = [700, 1700, 2700, 3500, 4300, 5200].map((ms, k) => setTimeout(() => setPhase(k + 1), ms)); return () => t.forEach(clearTimeout); }, []);
  const fits = ["Slim", "Regolare", "Oversize"];
  const rules = ["Dall'interno verso l'esterno, dal chiaro allo scuro", "Cintura e scarpe dalla stessa pelle", "Pochi colori d'accento"];
  return (
    <div className="w-full max-w-xs space-y-3 text-left">
      <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100">
        <p className="text-[10px] uppercase tracking-wider text-gray-400 mb-2">Vestibilità giacca</p>
        <div className="grid grid-cols-3 gap-2">
          {fits.map((f, k) => {
            const on = phase >= 1 && k === 2, locked = phase >= 2 && k < 2;
            return (
              <motion.div key={f} animate={{ opacity: locked ? 0.45 : 1 }} className={`rounded-xl border py-2 text-center text-xs ${on ? "border-gray-900 ring-2 ring-gray-900 font-semibold text-gray-900 bg-white" : "border-gray-200 bg-gray-50 text-gray-600"}`}>
                <span className={locked ? "line-through" : ""}>{locked ? "🔒 " : ""}{f}</span>
              </motion.div>
            );
          })}
        </div>
        <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: phase >= 2 ? 1 : 0, height: phase >= 2 ? "auto" : 0 }} className="text-[11px] text-amber-700 mt-2">🔒 Regolare: Sopra una maglia oversize serve una giacca oversize</motion.p>
      </div>
      <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex items-center gap-3">
        <MultiDot colors={phase >= 3 ? ["blu_navy", "bianco"] : ["blu_navy"]} className="w-9 h-9" />
        <span className="flex-1 text-sm font-semibold text-gray-800">Cravatta · {phase >= 3 ? "Blu Navy + Bianco" : "Blu Navy"}</span>
        <span className="text-[10px] px-2 py-1 rounded-lg bg-gray-100 text-gray-600 font-semibold">{phase >= 3 ? "Bicolore" : "Tinta unita"}</span>
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
        <p className="text-xs font-semibold text-amber-800 mb-1">💡 Perché funziona</p>
        {rules.map((r, k) => (
          <motion.p key={r} initial={{ opacity: 0, x: 20 }} animate={{ opacity: phase >= 4 + Math.min(k, 1) ? 1 : 0, x: phase >= 4 + Math.min(k, 1) ? 0 : 20 }} transition={{ delay: k * 0.25 }} className="text-[11px] text-amber-800">• {r}</motion.p>
        ))}
      </div>
      <div className="flex justify-center">
        <motion.span animate={{ scale: phase >= 6 ? [1, 1.3, 1] : 1 }} className={`px-4 py-2 rounded-full text-sm font-semibold border ${phase >= 6 ? "bg-rose-50 border-rose-200 text-rose-600" : "bg-white border-gray-200 text-gray-600"}`}>
          {phase >= 6 ? "❤️ Salvato" : "🤍 Salva nei Preferiti"}
        </motion.span>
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
  { scene: SceneFlow1, ms: FLOW_MS, title: "Combinazione manuale · 1/2", text: "Rispondi a poche domande: uomo o donna, quando e per quale occasione indosserai l'outfit, e i 2 capi da cui vuoi partire." },
  { scene: SceneFlow2, ms: FLOW_MS, title: "Combinazione manuale · 2/2", text: "Scegli il colore del primo capo: per il secondo ti mostro solo i colori che ci stanno bene. Gli altri capi (cintura, calzini, scarpe…) li propongo io, secondo le regole." },
  { scene: SceneRefine, title: "Rifinisci il tuo outfit", text: "Nel risultato scegli la vestibilità di ogni capo (le opzioni incoerenti si bloccano e ti dico perché), rendi un capo bicolore o tricolore, leggi perché l'abbinamento funziona e salvalo nei Preferiti." },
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
    timer.current = setTimeout(() => go(i + 1, false), SLIDES[i].ms || AUTO_MS);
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
        <motion.div key={i} className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center px-6 py-2 text-center gap-6 select-none"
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
          <div className="h-1 bg-gray-100"><motion.div key={i} className="h-full bg-gray-900" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: (SLIDES[i].ms || AUTO_MS) / 1000, ease: "linear" }} /></div>
        )}
      </div>
    </div>
  );
}
