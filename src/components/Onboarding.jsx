import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX, ArrowRight, Pause, Play } from "lucide-react";
import { ButtonMark, Wordmark } from "./Logo";
import { ALL_COLORS } from "./colorEngine";
import { speak, stopVoice, voiceOn, setVoiceOn, voiceAvailable } from "@/lib/voice";
import OutfitAvatar3D, { hasWebGL } from "./OutfitAvatar3D";
import { Ico, EmoText } from "@/components/Ico";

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
const SEGS = [["Uomo", "#38A3F5"], ["Giorno", "#f59e0b"], ["Casual", "#14b8a6"], ["Capi", "#6b7280"], ["Bianco", "#e5e7eb"], ["Navy", "#1f2a44"]];
function Phone({ done, current, children, segs = true }) {
  return (
    <div className="w-[248px] rounded-[30px] border-[5px] border-gray-900 bg-page shadow-xl overflow-hidden text-left">
      <div className="h-5 flex justify-center items-center"><span className="w-14 h-1.5 rounded-full bg-gray-900" /></div>
      {segs && <div className="px-3 pb-1 flex gap-1">
        {SEGS.map(([, c], k) => (
          <motion.span key={k} className="h-1.5 flex-1 rounded-full" animate={{ backgroundColor: k < done ? c : "#e5e7eb", outlineColor: "#111827" }}
            style={{ outline: k === current ? "1.5px solid #111827" : "none", outlineOffset: 1 }} />
        ))}
      </div>}
      <div className="px-3 pt-2 pb-4 min-h-[250px]">{children}</div>
    </div>
  );
}
function Tap({ show }) {
  return <AnimatePresence>{show && <motion.span initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
    className="absolute -right-1 -bottom-2 text-xl pointer-events-none drop-shadow" aria-hidden="true"><Ico e="👆" /></motion.span>}</AnimatePresence>;
}
function Opt({ label, on, tap, small }) {
  return (
    <div className={`relative rounded-xl border-2 hyphens-auto [overflow-wrap:anywhere] ${small ? "py-1.5 px-2 text-[11px]" : "py-2 px-3 text-xs"} font-semibold transition-colors ${on ? "border-gray-900 bg-gray-900 text-white" : "border-gray-200 bg-white text-gray-700"}`}>
      {typeof label === "string" ? <EmoText>{label.replace(/\//g, "/\u200b")}</EmoText> : label}<Tap show={tap} />
    </div>
  );
}
function SceneFlow1() {
  // 0 genere · 1 tap uomo · 2 fascia · 3 tap · 4 occasione · 5 tap · 6 capi · 7 tap camicia · 8 tap pantalone · 9 avanti
  const n = useSteps([900, 1700, 2600, 3400, 4300, 5100, 6000, 6900, 7800]);
  const screen = n < 2 ? 0 : n < 4 ? 1 : n < 6 ? 2 : 3;
  const S = [
    { t: "Sei uomo o donna?", o: ["♂ Uomo", "♀ Donna"], pick: [0] },
    { t: "Quando indosserai l'outfit?", o: ["☀️ Giorno", "🌙 Sera", "🌅 Versatile"], pick: [0] },
    { t: "Per quale occasione?", o: ["🎩 Formale", "💼 Business", "👕 Casual"], pick: [2] },
    { t: "Scegli 2 capi da cui partire", o: ["👔 Maglietta/Camicia", "👖 Pantalone", "👞 Scarpe", "🧥 Giacca"], pick: [0, 1] },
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
          <motion.span className="block w-10 h-10 rounded-full border border-gray-200" style={{ background: hex(c) }}
            animate={{ opacity: faded && !faded.has(c) ? 0.12 : 1, boxShadow: picked && c === target ? "0 0 0 2px #fff, 0 0 0 4px #111827" : "0 0 0 0 #0000" }} />
          <Tap show={tap && c === target} />
        </span>
      ))}
    </div>
  );
  const result = [["👔 Maglietta/Camicia", "bianco", "tua"], ["👖 Pantalone", "blu_navy", "tua"], ["🪢 Cintura", "marrone", "app"], ["🧦 Calzini", "blu_navy", "app"], ["👞 Scarpe", "marrone", "app"]];
  return (
    <Phone done={screen === 0 ? (n >= 1 ? 5 : 4) : screen === 1 ? (n >= 3 ? 6 : 5) : 6} current={screen === 2 ? -1 : 4 + screen}>
      <AnimatePresence mode="wait">
        <motion.div key={screen} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.25 }}>
          {screen === 0 && <><p className="text-sm font-bold text-gray-900 text-center mb-3">Maglietta/Camicia: che colore?</p>{grid(shirt, "bianco", null, n >= 1, n === 1)}</>}
          {screen === 1 && <><p className="text-sm font-bold text-gray-900 text-center">Pantalone</p><p className="text-[11px] text-gray-500 text-center mb-3">solo i colori abbinabili a <b>Bianco</b></p>{grid(pants, "blu_navy", okP, n >= 3, n === 3)}</>}
          {screen === 2 && (
            <div>
              <p className="text-sm font-bold text-gray-900 text-center mb-2">Ecco il tuo outfit! <Ico e="🎨" /></p>
              {result.map(([name, c, who], k) => (
                <motion.div key={name} initial={{ opacity: 0, x: 20 }} animate={{ opacity: n >= 4 + Math.max(0, k - 1) ? 1 : 0, x: n >= 4 + Math.max(0, k - 1) ? 0 : 20 }}
                  className="flex items-center gap-2 py-1">
                  <span className="w-6 h-6 rounded-full border border-gray-200" style={{ background: hex(c) }} />
                  <span className="flex-1 text-[11px] font-semibold text-gray-800"><EmoText>{name}</EmoText> · {ALL_COLORS[c]?.label}</span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded ${who === "tua" ? "bg-gray-900 text-white" : "bg-emerald-50 text-emerald-700"}`}>{who === "tua" ? "scelto da te" : "Consigliato"}</span>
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
  // 1 la maglia diventa oversize: come nell'app, la giacca passa subito a oversize e Slim/Regolare si bloccano · 2 perché funziona · 3 salvato
  const n = useSteps([1500, 4500, 6500]);
  const gl = useMemo(() => hasWebGL(), []);
  const fits = ["Slim", "Regolare", "Oversize"];
  const opts = { topType: "tshirt", topSleeves: "short", jacketOpen: true, pantsLength: "long", shoeType: "sneakers", shoesStyle: "closed", heelType: "flat", hatStyle: "fedora",
    topFit: n >= 1 ? "oversize" : "regolare", bottomFit: "regolare", jacketFit: n >= 1 ? "oversize" : "regolare" };
  const look = { top_color: "bianco", pants_color: "grigio_scuro", jacket_color: "cammello", shoes_color: "bianco" };
  return (
    <div className="w-full max-w-xs space-y-2 text-left">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {gl ? <OutfitAvatar3D view="front" height={190} outfit={look} gender="uomo" options={opts} /> : <div className="h-6" />}
      </div>
      <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100">
        <p className="text-[10px] uppercase tracking-wider text-gray-400 mb-2">Vestibilità giacca <span className="normal-case tracking-normal text-gray-500">· maglia {n >= 1 ? <b className="text-gray-800">oversize</b> : "regolare"}</span></p>
        <div className="grid grid-cols-3 gap-2">
          {fits.map((f, k) => {
            const on = n >= 1 ? k === 2 : k === 1, locked = n >= 1 && k < 2;
            return (
              <div key={f} className={`relative rounded-xl border py-2 text-center text-xs ${on ? "border-gray-900 ring-2 ring-gray-900 font-semibold text-gray-900 bg-white" : "border-gray-200 bg-gray-50 text-gray-600"} ${locked ? "opacity-50" : ""}`}>
                <span className={locked ? "line-through" : ""}>{locked ? <><Ico e="🔒" />{" "}</> : ""}{f}</span>
              </div>
            );
          })}
        </div>
        <motion.p animate={{ opacity: n >= 1 ? 1 : 0 }} className="text-[11px] text-amber-700 mt-2"><Ico e="🔒" /> Sopra una maglia oversize serve una giacca oversize</motion.p>
      </div>
      <div className="flex items-center justify-between gap-2">
        <motion.span animate={{ opacity: n >= 2 ? 1 : 0 }} className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5"><Ico e="💡" /> Perché funziona: 3 regole</motion.span>
        <motion.span animate={{ scale: n >= 3 ? [1, 1.25, 1] : 1 }} className={`text-[11px] font-semibold rounded-xl px-2.5 py-1.5 border ${n >= 3 ? "bg-rose-50 border-rose-200 text-rose-600" : "bg-white border-gray-200 text-gray-600"}`}><EmoText>{n >= 3 ? "❤️ Salvato" : "🤍 Salva"}</EmoText></motion.span>
      </div>
    </div>
  );
}

// ── Aggiungere capi al guardaroba: tipo, stagioni, vestibilità, più colori insieme → elenco ──
function SceneAddWardrobe() {
  // 1 tap Pantalone · 2 stagioni e vestibilità · 3 tap Regolare · 4 colori · 5 tap "Più capi insieme" · 6-8 tap 3 colori · 9 tap Aggiungi · 10 elenco
  const n = useSteps([900, 2100, 3000, 4200, 4900, 5700, 6400, 7100, 8000, 8800]);
  const screen = n < 2 ? 0 : n < 4 ? 1 : n < 10 ? 2 : 3;
  const cols = ["nero", "blu_navy", "grigio", "beige", "jeans", "verde_oliva", "marrone", "bianco"];
  const picks = ["blu_navy", "beige", "grigio"];
  const picked = picks.slice(0, Math.max(0, Math.min(3, n - 5)));
  const many = n >= 5;
  return (
    <Phone segs={false}>
      <AnimatePresence mode="wait">
        <motion.div key={screen} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.25 }} className="space-y-2">
          {screen < 3 && <p className="text-sm font-bold text-gray-900 text-center mb-2">Aggiungi capi</p>}
          {screen === 0 && <>
            <p className="text-[11px] font-medium text-gray-500">Tipo di capo</p>
            <div className="grid grid-cols-3 gap-1.5">
              {["👕 Maglietta/Camicia", "👖 Pantalone", "👟 Scarpe"].map((o, k) => <Opt key={o} small label={o} on={k === 1 && n >= 1} tap={k === 1 && n === 1} />)}
            </div>
          </>}
          {screen === 1 && <>
            <p className="text-[11px] font-medium text-gray-500">Stagioni in cui lo indossi</p>
            <div className="grid grid-cols-3 gap-1.5">{["❄️ Inverno", "🍂 Mezza stagione", "🏖️ Estate"].map((o) => <Opt key={o} small label={o} on />)}</div>
            <p className="text-[11px] font-medium text-gray-500 pt-1">Vestibilità</p>
            <div className="grid grid-cols-3 gap-1.5">{["Aderente", "Regolare", "Oversize"].map((o, k) => <Opt key={o} small label={o} on={k === 1 && n >= 3} tap={k === 1 && n === 3} />)}</div>
          </>}
          {screen === 2 && <>
            <div className="grid grid-cols-2 gap-1.5">
              <Opt small label="Un capo" on={!many} />
              <Opt small label="Più capi insieme" on={many} tap={n === 5} />
            </div>
            <div className="grid grid-cols-4 gap-2 justify-items-center pt-1">
              {cols.map((c) => (
                <span key={c} className="relative">
                  <motion.span className="block w-10 h-10 rounded-full border border-gray-200" style={{ background: hex(c) }}
                    animate={{ boxShadow: picked.includes(c) ? "0 0 0 2px #fff, 0 0 0 4px #111827" : "0 0 0 0 #0000" }} />
                  <Tap show={n >= 6 && n <= 8 && c === picks[n - 6]} />
                </span>
              ))}
            </div>
            <div className="relative mt-2 rounded-full py-2 text-center text-xs font-semibold text-white" style={{ background: picked.length ? "#111827" : "#d1d5db" }}>
              {picked.length > 1 ? `Aggiungi ${picked.length} capi` : picked.length === 1 ? "Aggiungi 1 capo" : "Aggiungi capi"}<Tap show={n === 9} />
            </div>
          </>}
          {screen === 3 && <>
            <p className="text-sm font-bold text-gray-900 text-center mb-1">Il tuo guardaroba</p>
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider"><Ico e="👖" /> {`Pantaloni · ${picks.length}`}</p>
            {picks.map((c, k) => (
              <motion.div key={c} initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15 + k * 0.25 }}
                className="flex items-center gap-2 bg-white rounded-xl border border-gray-100 px-2 py-1.5">
                <span className="w-6 h-6 rounded-full border border-gray-200" style={{ background: hex(c) }} />
                <span className="flex-1"><span className="block text-[11px] font-semibold text-gray-800">{ALL_COLORS[c]?.label}</span><span className="block text-[9px] text-gray-400">Regolare · Tutto l'anno</span></span>
              </motion.div>
            ))}
          </>}
        </motion.div>
      </AnimatePresence>
    </Phone>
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
        <span className="px-3 py-1.5 rounded-full bg-gray-900 text-white font-semibold"><Ico e="✨" /> Suggerimento {i + 1}</span>
        <motion.span key={i} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 font-semibold">Non disponibile</motion.span>
      </div>
    </div>
  );
}

function SceneStart() {
  return (
    <div className="w-full max-w-xs space-y-3">
      <p className="text-sm font-bold text-gray-900">Come vuoi creare il tuo outfit?</p>
      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="rounded-2xl bg-gray-900 text-white p-4 flex flex-col items-center gap-0.5 shadow-lg"><span className="text-3xl inline-flex"><Ico e="⚡" /></span><span className="text-[10px] text-white/60">Modalità 1</span><span className="text-sm font-bold">Abbinamento veloce</span></motion.div>
      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }} className="rounded-2xl bg-white border-2 border-gray-200 p-4 flex flex-col items-center gap-0.5 text-center"><span className="text-3xl inline-flex"><Ico e="🪄" /></span><span className="text-[10px] text-gray-400">Modalità 2</span><span className="text-sm font-bold text-gray-800">Crea il tuo guardaroba e ti suggerisco l'outfit</span></motion.div>
    </div>
  );
}

const MODE1 = { num: "Modalità 1", nome: "Abbinamento veloce", cls: "bg-gray-900 text-white border-2 border-gray-900" };
const MODE2 = { num: "Modalità 2", nome: "Ti suggerisco l'outfit", cls: "bg-white text-gray-800 border-2 border-gray-200" };
const SLIDES = [
  { scene: SceneWelcome, title: "Benvenuto in HueFit", text: "Abbina i colori come un sarto, in due modi: scegli tu, oppure scelgo io dal tuo guardaroba.", say: "Benvenuto in HueFit! Qui impari ad abbinare i colori dei vestiti come un vero sarto. Puoi farlo in due modi: scegli tu i capi, oppure li scelgo io dal tuo guardaroba." },
  { scene: SceneFlow1, ms: FLOW_MS, mode: MODE1, title: "Rispondi a 4 domande", text: "Uomo o donna, quando, per quale occasione e da quali 2 capi parti.", say: "Prima modalità: l'abbinamento veloce. Rispondi a quattro domande semplici: se sei uomo o donna, in che momento della giornata, per quale occasione, e da quali due capi vuoi partire." },
  { scene: SceneFlow2, ms: FLOW_MS, mode: MODE1, title: "Scegli i colori, capo per capo", text: "Vedi solo i colori giusti. Cintura, calzini e scarpe li scegli tu, oppure li completo io.", say: "Poi scegli i colori, un capo alla volta. Ti mostro solo i colori che stanno bene con quelli già scelti. Cintura, calzini e scarpe puoi sceglierli tu, oppure li completo io." },
  { scene: SceneRefine, ms: FLOW_MS, mode: MODE1, title: "Rifinisci e guardalo sull'avatar", text: "Cambia vestibilità e colori: l'avatar si veste subito. Le scelte incoerenti si bloccano.", say: "Alla fine rifinisci l'outfit: cambia la vestibilità o un colore, e l'avatar si veste subito. Se una scelta non rispetta le regole di stile, la blocco e ti spiego perché." },
  { scene: SceneAddWardrobe, ms: FLOW_MS, mode: MODE2, title: "Aggiungi i capi in pochi tocchi", text: "Scegli tipo, stagioni e vestibilità, poi tocca tutti i colori che hai: ogni colore diventa un capo.", say: "Seconda modalità: il tuo guardaroba. Aggiungi i capi che hai in pochi tocchi. Scegli il tipo, le stagioni e la vestibilità, poi tocca tutti i colori che possiedi: ogni colore diventa un capo." },
  { scene: SceneSuggest, mode: MODE2, title: "Scegli l'occasione, al resto penso io", text: "Ti propongo outfit corretti dal tuo guardaroba. Capo da lavare? «Non disponibile» e lo cambio.", say: "Poi scegli l'occasione, e al resto penso io: ti propongo outfit corretti con i tuoi vestiti. Se un capo è da lavare, tocca «Non disponibile» e lo cambio subito." },
  { scene: SceneStart, title: "Si parte!", text: "Scegli la modalità che preferisci. La guida è sempre in «Come funziona HueFit?».", say: "Ecco fatto! Scegli la modalità che preferisci. Se ti serve, ritrovi questa guida in «Come funziona HueFit?»." },
];

export default function Onboarding() {
  const [open, setOpen] = useState(() => !guideSeen());
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const left = useRef(null);   // ms rimanenti della scheda quando si mette in pausa
  const started = useRef(0);
  const timer = useRef(null);
  // voce: legge la scheda; la scheda successiva arriva quando la voce ha finito
  const [voice, setVoice] = useState(() => voiceOn() && voiceAvailable());
  const [spoken, setSpoken] = useState(-1);   // indice della scheda già letta
  const [blocked, setBlocked] = useState(false); // il browser vuole un tocco prima di parlare
  const slideStart = useRef(0);
  useEffect(() => {
    const on = () => { setI(0); setAuto(true); setPaused(false); setOpen(true); };
    window.addEventListener("huefit-guide", on);
    return () => window.removeEventListener("huefit-guide", on);
  }, []);
  const close = () => { stopVoice(); try { localStorage.setItem(GUIDE_KEY, "1"); } catch { /* */ } setOpen(false); };
  useEffect(() => { slideStart.current = performance.now(); }, [i, open]);
  useEffect(() => {
    if (!open || !voice || paused) { stopVoice(); return; }
    setSpoken(-1);
    speak(SLIDES[i].say, (wasBlocked) => { setBlocked(wasBlocked); setSpoken(i); }, i + 1);
    return () => stopVoice();
  }, [i, open, voice, paused]);
  useEffect(() => () => stopVoice(), []);
  const toggleVoice = () => {
    if (!voiceAvailable()) return;
    if (voice && !blocked) { setVoice(false); setVoiceOn(false); return; }
    setBlocked(false); setVoiceOn(true);
    if (voice) { speak(SLIDES[i].say, (b) => { setBlocked(b); setSpoken(i); }, i + 1); } else setVoice(true);
  };
  const go = (n, user = true) => { if (user) { setAuto(false); setPaused(false); } if (n >= SLIDES.length) return close(); if (n < 0) return; setDir(n > i ? 1 : -1); setI(n); };
  useEffect(() => { left.current = null; }, [i]);
  useEffect(() => {
    if (!open || !auto || paused || i >= SLIDES.length - 1) return;
    if (voice && spoken !== i) return; // aspetto che la voce finisca la scheda
    const ms = voice ? Math.max(900, (SLIDES[i].ms || AUTO_MS) - (performance.now() - slideStart.current))
      : left.current ?? (SLIDES[i].ms || AUTO_MS);
    started.current = performance.now();
    timer.current = setTimeout(() => go(i + 1, false), ms);
    return () => {
      clearTimeout(timer.current);
      left.current = Math.max(0, ms - (performance.now() - started.current));
    };
  }, [i, open, auto, paused, voice, spoken]);
  if (!open) return null;
  const S = SLIDES[i], Scene = S.scene, last = i === SLIDES.length - 1;
  return (
    <div className="fixed inset-0 z-[80] bg-page flex flex-col" role="dialog" aria-modal="true" aria-label="Guida di HueFit"
      style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-400">{i + 1} di {SLIDES.length}</span>
          {voiceAvailable() && (
            <button type="button" onClick={toggleVoice} aria-pressed={voice && !blocked}
              aria-label={voice && !blocked ? "Spegni la voce" : "Accendi la voce"}
              className={`flex items-center gap-1.5 min-h-[44px] px-3 rounded-full text-sm font-semibold ${voice && !blocked ? "text-gray-700 hover:bg-gray-100" : "bg-gray-900 text-white"}`}>
              {voice && !blocked ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {blocked && voice ? "Tocca per ascoltare" : voice ? "Voce" : "Voce spenta"}
            </button>
          )}
        </div>
        {!last && <button type="button" onClick={close} className="min-h-[44px] px-3 rounded-full text-sm font-semibold text-gray-500 hover:bg-gray-100">Salta</button>}
      </div>
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={i} className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center px-6 py-2 text-center gap-5 select-none"
          custom={dir} initial={{ x: dir * 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -dir * 80, opacity: 0 }} transition={{ duration: 0.25 }}
          drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.3}
          onDragEnd={(_, info) => { if (info.offset.x < -60) go(i + 1); else if (info.offset.x > 60) go(i - 1); }}>
          <div className="max-w-sm space-y-2">
            {S.mode && <span className={`inline-flex flex-col items-center rounded-2xl px-4 py-1.5 leading-tight text-center ${S.mode.cls}`}><span className="text-[11px] font-semibold opacity-75">{S.mode.num}</span><span className="text-xs font-bold">{S.mode.nome}</span></span>}
            <h2 className="text-2xl font-bold text-gray-900 leading-tight">{S.title}</h2>
            <p className="text-base font-medium text-gray-700 leading-snug">{S.text}</p>
          </div>
          <div className="min-h-[260px] w-full flex items-center justify-center"><Scene /></div>
        </motion.div>
      </AnimatePresence>
      <div className="flex justify-center gap-2 pb-4" role="tablist" aria-label="Schede della guida">
        {SLIDES.map((_, k) => (
          <button key={k} type="button" aria-label={`Scheda ${k + 1}`} aria-selected={k === i} onClick={() => go(k)}
            className="h-10 min-w-[28px] px-1 flex items-center justify-center"><span className={`block h-2 rounded-full transition-all ${k === i ? "w-6 bg-gray-900" : "w-2 bg-gray-300"}`} /></button>
        ))}
      </div>
      {/* Stessa barra in basso del resto dell'app: Indietro a sinistra, azione a destra */}
      <div className="border-t border-gray-100 bg-white/95">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {i > 0 ? <button type="button" onClick={() => go(i - 1)} className="min-h-[44px] px-3 -ml-3 rounded-full text-sm font-medium text-gray-600 hover:bg-gray-100">← Indietro</button> : <span />}
          {auto && !last && (
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Riprendi la guida" : "Metti in pausa la guida"}
              className="flex items-center gap-1.5 min-h-[44px] px-4 rounded-full border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50">
              {paused ? <><Play className="w-4 h-4" /> Riprendi</> : <><Pause className="w-4 h-4" /> Pausa</>}
            </button>
          )}
          <button type="button" onClick={() => go(i + 1)}
            className="flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-gray-900 text-white text-sm font-semibold shadow-md active:scale-95">
            {last ? "Inizia" : "Avanti"} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {auto && !last && (
          <><div className="h-1 bg-gray-100"><div key={i} className="h-full bg-gray-900 origin-left"
            style={{ animation: `huefit-guide-bar ${Math.max(SLIDES[i].ms || AUTO_MS, voice && !blocked ? SLIDES[i].say.length * 70 + 900 : 0) / 1000}s linear forwards`, animationPlayState: paused ? "paused" : "running" }} /></div>
          <style>{"@keyframes huefit-guide-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}"}</style></>
        )}
      </div>
    </div>
  );
}
