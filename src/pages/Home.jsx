import Logo from "@/components/Logo";
import ColorFamilies from "@/components/ColorFamilies";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, RotateCcw, Share2, Heart, Pencil } from "lucide-react";
import { toast } from "sonner";

import StepIndicator from "@/components/StepIndicator";
import OccasionCard from "@/components/OccasionCard";
import GarmentChoice from "@/components/GarmentChoice";
import ColorSwatch from "@/components/ColorSwatch";
import ColorSequence from "@/components/ColorSequence";
import BottomBar from "@/components/BottomBar";
import WardrobeColorIcon from "@/components/WardrobeColorIcon";
import { openGuide } from "@/components/Onboarding";
import AccessoryResult, { MultiDot } from "@/components/AccessoryResult";
import OutfitPreview from "@/components/OutfitPreview";
import OutfitAvatar from "@/components/OutfitAvatar";
import PieceTiles, { scrollToEl } from "@/components/PieceTiles";
import ColorTypeSelector, { extraColors } from "@/components/ColorTypeSelector";
import OutfitExplanation from "@/components/OutfitExplanation";
import { appliedRules, fixFits, fitRule, FITS, shoeTypes, shoeStyleOf, fitReason, SHOE_LABELS } from "@/engine/style";
import FitPicker from "@/components/FitPicker";
import ChoiceGroup from "@/components/ChoiceGroup";
import { sortColors } from "@/engine/style";
import GenderSelector from "@/components/GenderSelector";
import { GenderIcon, GENDER_COLOR, pieceIcon, shoeOption, hatOptions } from "@/components/StyleIcons";
import TimeSlotSelector from "@/components/TimeSlotSelector";
import WomanGarmentType from "@/components/WomanGarmentType";
import { ALL_COLORS, getCompatibleSecondColors } from "@/components/colorEngine";
import {
  applies, candidates, isRequired, secondStartOptions, pieceLabel, accentOptions,
  settle, complete, strictOptions, openOptions, canComplete,
} from "@/engine/outfit";

// ─────────────────────────────────────────────────────────────
// Stato del percorso: un unico reducer, passi identificati per nome.
// ─────────────────────────────────────────────────────────────
const STORAGE_KEY = "stileperfetto_wizard_v2";
import { loadFavorites, saveFavorites } from "@/lib/favorites";
import { Ico, icoNode } from "@/components/Ico";
import ShareOutfit from "@/components/ShareOutfit";

const DEFAULT_AVATAR = {
  topType: "tshirt", topSleeves: "short", jacketOpen: true, hatStyle: "fedora",
  pantsLength: "long", shoesStyle: "closed", heelType: "flat", heelOpen: "closed", bottomType: "pants",
  topFit: "regolare", bottomFit: "regolare", jacketFit: "regolare",
};

const INITIAL = {
  mode: null,       // null = schermata iniziale; "manual" = combinazione manuale
  step: "gender",
  gender: null,
  timeSlot: null,
  occasion: null,
  outfitType: null, // "two_piece" | "dress"
  start: [],        // pezzi di partenza, in ordine di scelta
  colorType: {},    // pezzo -> "solid" | "bicolor" | "tricolor"
  outfit: {},       // pezzo -> colore principale
  second: {},       // pezzo -> secondo colore (bicolore/tricolore)
  third: {},        // pezzo -> terzo colore (tricolore)
  autofill: false,  // true = i capi obbligatori non scelti mostrano il colore consigliato (senza vincolare gli altri)
  avatar: DEFAULT_AVATAR,
  saved: false,
};

const STEP_LABELS = {
  gender: "Genere", time: "Fascia oraria", occasion: "Occasione",
  garments: "Capi", color1: "Colore 1", color2: "Colore 2", dress: "Vestito", result: "Risultato",
};

function stepsFor(s) {
  const base = ["gender", "time", "occasion"];
  if (s.gender === "donna" && s.outfitType === "dress") return [...base, "dress", "result"];
  return [...base, "garments", "color1", "color2", "result"];
}

function reducer(s, a) {
  const clearColors = { outfit: {}, second: {}, third: {}, colorType: {}, userSet: {}, autofill: false, saved: false };
  switch (a.type) {
    case "hydrate": return { ...INITIAL, ...a.state, avatar: { ...DEFAULT_AVATAR, ...(a.state.avatar || {}) } };
    case "goto": return { ...s, step: a.step };
    case "mode": return { ...s, mode: a.value };
    case "gender":
      if (s.gender === a.value) return s;
      return { ...s, gender: a.value, outfitType: a.value === "uomo" ? "two_piece" : null, start: [], ...clearColors, avatar: { ...s.avatar, bottomType: "pants" } };
    case "time": return s.timeSlot === a.value ? s : { ...s, timeSlot: a.value, ...clearColors };
    case "occasion": return s.occasion === a.value ? s : { ...s, occasion: a.value, ...clearColors,
      // nel Business si parte dalla camicia a maniche lunghe (la maglietta si può scegliere a mano)
      avatar: a.value === "semiformale" ? { ...s.avatar, topType: "shirt", topSleeves: "long" } : s.avatar };
    case "outfitType": return s.outfitType === a.value ? s : { ...s, outfitType: a.value, start: [], ...clearColors };
    case "start": {
      // i capi appena scelti ripartono da vestibilità regolare
      const FIT = { top: "topFit", bottom: "bottomFit", jacket: "jacketFit" };
      const avatar = { ...(s.avatar || {}) };
      for (const p of a.value) if (!s.start.includes(p) && FIT[p]) avatar[FIT[p]] = "regolare";
      return { ...s, start: a.value, avatar, ...clearColors };
    }
    case "colorType": {
      const keep = a.piece === s.start[0] ? {} : Object.fromEntries(Object.entries(s.outfit).filter(([p]) => p === s.start[0]));
      const only = (m) => Object.fromEntries(Object.entries(m || {}).filter(([p]) => keep[p]));
      return { ...s, colorType: { ...s.colorType, [a.piece]: a.value }, outfit: { ...keep }, second: only(s.second), third: only(s.third), saved: false };
    }
    case "primary": {
      let outfit = { ...s.outfit, [a.piece]: a.value };
      let second = { ...s.second, [a.piece]: null }, third = { ...(s.third || {}), [a.piece]: null };
      // cambiare il primo capo azzera il secondo e il resto dell'outfit
      if (a.piece === s.start[0] || a.piece === "dress") { outfit = { [a.piece]: a.value }; second = {}; third = {}; }
      return { ...s, outfit, second, third, userSet: { ...(s.userSet || {}), [a.piece]: true }, saved: false };
    }
    case "secondary": case "tertiary": {
      const second = a.type === "secondary" ? { ...s.second, [a.piece]: a.value } : s.second;
      const third = { ...(s.third || {}), [a.piece]: a.type === "tertiary" ? a.value : null };
      // i colori del primo capo condizionano il secondo: se cambiano, il secondo capo si risceglie
      const outfit = a.piece === s.start[0] ? { [a.piece]: s.outfit[a.piece] } : s.outfit;
      return { ...s, second, third, outfit, userSet: { ...(s.userSet || {}), [a.piece]: true }, saved: false };
    }
    case "multiMode": {   // pagina del risultato: tinta unita / bicolore / tricolore senza toccare il resto
      const second = { ...s.second }, third = { ...(s.third || {}) };
      if (a.value === "solid") { second[a.piece] = null; third[a.piece] = null; }
      if (a.value === "bicolor") third[a.piece] = null;
      return { ...s, colorType: { ...s.colorType, [a.piece]: a.value }, second, third, saved: false,
        // un colore consigliato che l'utente personalizza diventa una sua scelta
        userSet: s.outfit[a.piece] ? { ...(s.userSet || {}), [a.piece]: true } : s.userSet };
    }
    case "outfit": {
      // capi tornati "da scegliere": si azzerano anche i loro colori secondari
      const keep = (m) => Object.fromEntries(Object.entries(m || {}).filter(([p]) => a.keep.includes(p)));
      return { ...s, outfit: a.value, userSet: keep(s.userSet), second: keep(s.second), third: keep(s.third) };
    }
    case "autofill": return { ...s, autofill: a.value, saved: false };
    case "avatar": return { ...s, avatar: a.value, saved: false };
    case "saved": return { ...s, saved: true };
    case "reset": return { ...INITIAL };
    default: return s;
  }
}

// ─────────────────────────────────────────────────────────────
const fadeVariant = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.15 } },
};

const ICONS = { top: "👕", bottom: "👖", shoes: pieceIcon("shoes"), socks: "🧦", collant: "🧦", belt: pieceIcon("belt"), jacket: pieceIcon("jacket"), hat: pieceIcon("hat"), tie: pieceIcon("tie"), bag: "👜", jewels: "💍", dress: "👗" };
const NONE_LABELS = { belt: "Nessuna cintura", jacket: "Senza giacca", hat: "Senza cappello", tie: "Senza cravatta", collant: "Senza collant", bag: "Senza borsa", jewels: "Senza gioielli" };
const SHORT = {
  top: (f, a) => (a.topType === "tshirt" ? "Maglietta" : "Camicia"), bottom: (f, a) => (f && a.bottomType === "gonna" ? "Gonna" : "Pantalone"),
  jacket: () => "Giacca", shoes: () => "Scarpe", dress: () => "Vestito",
};
const NO_BICOLOR = new Set(["collant", "bag", "jewels"]);
// Ordine dei capi da scegliere: prima il capo sotto e poi quello sopra (maglia → cravatta → giacca), dalla testa ai piedi;
// alla fine gli accessori (cappello, borsa, gioielli)
const RESULT_ORDER = ["top", "tie", "jacket", "belt", "bottom", "socks", "collant", "shoes", "hat", "bag", "jewels"];
const VIVID = new Set(["red", "pink", "purple", "warm", "earth", "blue", "green"]);

function getFashionRule(gender, isDress, occasion) {
  if (gender === "donna") return {
    formale: "Formale: eleganza sobria, un solo punto di colore, scarpe e borsa coordinate, collant velati.",
    semiformale: "Business casual: più libertà nei colori, ma scarpe e borsa restano nella stessa famiglia.",
    casual: "Casual: puoi osare, con al massimo 3 colori d'accento e un solo colore protagonista.",
  }[occasion];
  return {
    formale: "Formale: abito intero e scuro, camicia chiara, cravatta più scura della camicia, scarpe e cintura identiche.",
    semiformale: "Business casual: spezzato ben contrastato, camicia più chiara della giacca, pelle della stessa famiglia.",
    casual: "Casual: neutri come base, al massimo 3 colori d'accento e un solo colore protagonista.",
  }[occasion];
}

export default function Home() {
  const [s, dispatch] = useReducer(reducer, INITIAL);
  const hydrated = useRef(false);
  const womanTypeRef = useRef(null);

  const steps = stepsFor(s);
  const stepIndex = Math.max(0, steps.indexOf(s.step));
  const isDress = s.gender === "donna" && s.outfitType === "dress";
  const female = s.gender === "donna";
  // Il codice di stile fissa alcune scelte: niente bermuda né sandali nel formale e nel
  // business casual, e nel formale maschile solo camicia a maniche lunghe.
  const avLocks = useMemo(() => {
    const l = {};
    if (s.occasion === "formale" || s.occasion === "semiformale") l.pantsLength = "long";
    if (!female && s.occasion === "formale") { l.topType = "shirt"; l.topSleeves = "long"; }
    return l;
  }, [s.occasion, female]);
  // Tipo di scarpe: solo quelli adatti all'occasione; da esso derivano scarpa aperta/chiusa e tacco
  const shoeChoices = useMemo(() => shoeTypes(s.gender, s.occasion), [s.gender, s.occasion]);
  const av = useMemo(() => {
    const base = { ...DEFAULT_AVATAR, ...s.avatar, ...avLocks };
    const shoeType = shoeChoices.includes(base.shoeType) ? base.shoeType : shoeChoices[0];
    return { ...base, shoeType, ...shoeStyleOf(shoeType) };
  }, [s.avatar, avLocks, shoeChoices]);
  const ctx = useMemo(() => ({
    gender: s.gender, timeSlot: s.timeSlot, occasion: s.occasion, outfitType: s.outfitType,
    shoesStyle: av.shoesStyle, shoeType: av.shoeType, topType: av.topType, bottomType: female ? av.bottomType : "pants", pantsLength: av.pantsLength,
    multi: Object.fromEntries(Object.entries(s.second || {}).filter(([, c]) => c).map(([p, c]) => [p, [c, (s.third || {})[p]].filter(Boolean)])),
  }), [s.gender, s.timeSlot, s.occasion, s.outfitType, av.shoesStyle, av.shoeType, av.topType, av.bottomType, av.pantsLength, female, s.second, s.third]);
  const locked = isDress ? ["dress"] : s.start;

  // ── Ripristino dopo ricarica / ritorno dai Preferiti ──
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && typeof saved === "object") dispatch({ type: "hydrate", state: saved });
      }
    } catch { /* stato corrotto: si riparte da capo */ }
    // arrivo dal tasto Home: mostro la scelta iniziale (l'abbinamento a metà resta, si riprende con "Riprendi")
    try {
      if (sessionStorage.getItem("huefit_home_scelta")) { sessionStorage.removeItem("huefit_home_scelta"); dispatch({ type: "mode", value: null }); }
    } catch { /* ignore */ }
    hydrated.current = true;
    try {
      const st = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null")?.step || "gender";
      window.history.replaceState({ ...(window.history.state || {}), sp: st, prev: null }, "");
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch { /* ignore */ }
  }, [s]);

  // Se il passo salvato non è valido per le scelte attuali, torna al primo passo utile
  useEffect(() => {
    if (!steps.includes(s.step)) dispatch({ type: "goto", step: "gender" });
  }, [steps, s.step]);

  // ── Tasto Indietro del browser / Android ──
  useEffect(() => {
    const onPop = (e) => {
      const st = e.state?.sp;
      if (st === "chooser") dispatch({ type: "mode", value: null });
      else if (st && STEP_LABELS[st]) dispatch({ type: "goto", step: st });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Tocco su Home o sul logo mentre si è già in Home: se c'è un outfit in corso si chiede conferma
  const [askReset, setAskReset] = useState(false);
  useEffect(() => {
    const h = () => {
      try { sessionStorage.removeItem("huefit_home_scelta"); } catch { /* ignore */ }
      dispatch({ type: "mode", value: null });
      try { window.scrollTo({ top: 0 }); } catch { /* ignore */ }
    };
    window.addEventListener("outfit-home", h);
    return () => window.removeEventListener("outfit-home", h);
  });
  useEffect(() => {
    if (!askReset) return;
    const k = (e) => e.key === "Escape" && setAskReset(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [askReset]);

  function goTo(step, { replace = false } = {}) {
    const from = s.step;
    dispatch({ type: "goto", step });
    {
      try {
        const st = { ...(window.history.state || {}), sp: step, prev: replace ? null : from };
        if (replace) window.history.replaceState(st, ""); else window.history.pushState(st, "");
      } catch { /* ignore */ }
    }
    try { window.scrollTo({ top: 0, behavior: "instant" }); } catch { /* ignore */ }
  }
  function doReset(keepMode = false) {
    dispatch({ type: "reset" });
    if (keepMode === true) dispatch({ type: "mode", value: "manual" });
    try { sessionStorage.removeItem(STORAGE_KEY); window.history.replaceState({ ...(window.history.state || {}), sp: "gender", prev: null }, ""); } catch { /* ignore */ }
    try { window.scrollTo({ top: 0 }); } catch { /* ignore */ }
  }

  // ── Outfit nel risultato: contano solo i capi scelti dall'utente; gli altri restano "da scegliere" ──
  const chosen = useMemo(() => (s.step !== "result" ? s.outfit
    : settle(ctx, Object.fromEntries(Object.entries(s.outfit).filter(([p]) => locked.includes(p) || (s.userSet || {})[p])), locked)),
    [s.step, ctx, s.outfit, s.userSet, locked.join()] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const outfit = useMemo(() => (s.step === "result" && s.autofill ? complete(ctx, chosen) : chosen), [s.step, s.autofill, ctx, chosen]);
  useEffect(() => {
    if (s.step === "result" && JSON.stringify(outfit) !== JSON.stringify(s.outfit)) dispatch({ type: "outfit", value: outfit, keep: Object.keys(chosen) });
  }, [outfit, chosen, s.step, s.outfit]);
  // Capo aperto nella fisarmonica del risultato
  const [openPiece, setOpenPiece] = useState(null);
  const completeRef = useRef(null); // "Completa l'outfit": ci si torna dopo "Fatto" se restano capi da scegliere
  // Dopo "Fatto" il pannello si chiude con un'animazione: aspetto che finisca, poi scorro con la posizione calcolata
  // (sul telefono lo scorrimento "morbido" verso un elemento si interrompe se la pagina cambia altezza mentre scorre).
  const backToComplete = () => scrollToEl(() => completeRef.current, 80, 320);

  useEffect(() => { setOpenPiece(null); }, [s.step, s.mode]);
  useEffect(() => {
    if (!openPiece) return;
    const t = setTimeout(() => {   // aprendo un capo più in basso la pagina si sposta: lo riporto in vista
      const y = document.querySelector(`[aria-controls="capo-${openPiece}"]`)?.getBoundingClientRect().top;
      if (y != null && (y < 72 || y > window.innerHeight * 0.45)) window.scrollBy({ top: y - 84, behavior: "smooth" });
    }, 260);
    return () => clearTimeout(t);
  }, [openPiece]);
  const fitHas = useMemo(() => ({ top: !!outfit.top && !isDress, bottom: !!outfit.bottom && !isDress, jacket: !!outfit.jacket }), [outfit.top, outfit.bottom, outfit.jacket, isDress]);
  // Vestibilità sistemate secondo la regola delle proporzioni
  const avFull = useMemo(() => ({ ...av, ...fixFits(av, s.occasion, s.gender, fitHas) }), [av, s.occasion, s.gender, fitHas]);
  const FIT_OF = { top: "topFit", bottom: "bottomFit", jacket: "jacketFit" };
  const setAv = (patch) => dispatch({ type: "avatar", value: { ...s.avatar, ...patch } });
  // la maglietta parte con le maniche corte, la camicia con le lunghe
  const topTypePick = () => (
    <ChoiceGroup label="Tipo di top" value={avFull.topType}
      onChange={(k) => setAv({ topType: k, topSleeves: k === "tshirt" ? "short" : "long" })}
      options={[{ key: "tshirt", label: "👕 Maglietta" }, { key: "shirt", label: "👔 Camicia" }]} />
  );
  const fitPicker = (piece, center = false, withType = true) => {
    const field = FIT_OF[piece];
    if (!field || isDress) return null;
    const skirt = piece === "bottom" && bottomIsSkirt;
    // per "Maglietta / Camicia" si sceglie subito il tipo, prima della vestibilità
    const typePick = piece === "top" && withType && !avLocks.topType && <div className="mb-3 text-left">{topTypePick()}</div>;
    return (
      <>{typePick}<FitPicker
        center={center}
        title={piece === "top" ? (avFull.topType === "tshirt" ? "Vestibilità maglietta" : "Vestibilità camicia") : piece === "jacket" ? "Vestibilità giacca" : skirt ? "Vestibilità gonna" : "Vestibilità pantalone"}
        variant={piece === "jacket" ? "jacket" : skirt ? "skirt" : "default"}
        kind={piece === "bottom" ? (skirt ? "skirt" : "bottom") : piece}
        color={ALL_COLORS[s.outfit[piece] || outfit[piece]]?.hex}
        value={avFull[field]}
        choices={FITS.map((v) => ({ key: v, reason: fitReason(field, v, avFull, s.occasion, s.gender, fitHas) }))}
        onChange={(v) => dispatch({ type: "avatar", value: { ...s.avatar, ...fixFits({ ...avFull, [field]: v }, s.occasion, s.gender, fitHas, field) } })}
      /></>
    );
  };

  // Scorri alla scelta del tipo di outfit (donna)
  useEffect(() => {
    if (s.step === "occasion" && female && s.occasion && !s.outfitType) womanTypeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [s.step, female, s.occasion, s.outfitType]);

  // ── Passi ──
  const [g1, g2] = s.start;
  const pieceFor = { color1: g1, color2: g2, dress: "dress" };
  // Riepilogo delle scelte per la barra di avanzamento
  const colorSummary = (p) => {
    const a = ALL_COLORS[s.outfit[p]], b = ALL_COLORS[s.second[p]], c = b && ALL_COLORS[(s.third || {})[p]];
    return a ? { summary: a.label + (c ? " +2" : b ? " +1" : ""), dots: [a.hex, ...(b ? [b.hex] : []), ...(c ? [c.hex] : [])],
      color: c ? `linear-gradient(90deg, ${a.hex} 0 60%, ${b.hex} 60% 90%, ${c.hex} 90% 100%)` : b ? `linear-gradient(90deg, ${a.hex} 0 65%, ${b.hex} 65% 100%)` : a.hex } : {};
  };
  // Colore e icona di ogni scelta, mostrati sul segmento della barra di avanzamento
  const CHOICE = {
    gender: { uomo: ["Uomo", "♂", GENDER_COLOR.uomo], donna: ["Donna", "♀", GENDER_COLOR.donna] },
    time: { giorno: ["Giorno", "☀️", "#F2C14E"], sera: ["Sera", "🌙", "#3730A3"], misto: ["Versatile", "🌅", "linear-gradient(90deg,#F2C14E,#3730A3)"] },
    occasion: { formale: ["Formale", "🎩", "#111827"], semiformale: ["Business", "💼", "#1E3A5F"], casual: ["Casual", "👕", "#2EC4B6"] },
  };
  const choice = (k, v) => { const c = CHOICE[k][v]; return c ? { summary: c[0], icon: c[1], color: c[2] } : {}; };
  const stepItems = steps.map((k) => ({
    key: k, label: STEP_LABELS[k],
    ...(k === "gender" ? choice("gender", s.gender)
      : k === "time" ? choice("time", s.timeSlot)
      : k === "occasion" ? choice("occasion", s.occasion)
      : k === "garments" ? (s.start.length ? { summary: isDress ? "Vestito" : s.start.map((p) => SHORT[p] ? SHORT[p](female, av) : pieceLabel(p, ctx)).join("\n"),
          icon: isDress ? "👗" : <span className="inline-flex flex-nowrap items-center -space-x-1">{s.start.map((p) => <span key={p} className="inline-flex">{icoNode(p === "bottom" && female && av.bottomType === "gonna" ? "skirt" : p === "top" ? (av.topType === "tshirt" ? "👕" : "👔") : ICONS[p], { size: "1.6em" })}</span>)}</span>, color: "#6B7280" } : {})
      : k === "color1" ? colorSummary(g1) : k === "color2" ? colorSummary(g2) : k === "dress" ? colorSummary("dress") : {}),
  }));
  function colorStepOptions(step) {
    if (step === "color1") return g1 ? candidates(g1, ctx) : [];
    if (step === "color2") return g1 && g2 && outfit[g1] ? secondStartOptions(ctx, g1, outfit[g1], g2) : [];
    if (step === "dress") return candidates("dress", ctx);
    return [];
  }
  function stepComplete(step) {
    switch (step) {
      case "gender": return !!s.gender;
      case "time": return !!s.timeSlot;
      case "occasion": return !!s.occasion && (!female || !!s.outfitType);
      case "garments": return s.start.length === 2;
      case "color1": case "color2": case "dress": {
        const p = pieceFor[step];
        if (!p || !s.outfit[p]) return false;
        const n = extraColors(s.colorType[p] || "solid");
        return (n < 1 || !!s.second[p]) && (n < 2 || !!(s.third || {})[p]);
      }
      default: return false;
    }
  }
  const canNext = s.step !== "result" && stepComplete(s.step);
  const nextStep = steps[stepIndex + 1];
  const prevStep = steps[stepIndex - 1];
  const nextLabel = nextStep === "result" ? "Risultato" : "Avanti";

  // ── Dati per anteprima, avatar e spiegazione ──
  const sec = (p) => s.second[p] || null;
  const ter = (p) => (s.second[p] && (s.third || {})[p]) || null;
  const preview = {
    top_color: isDress ? outfit.dress : outfit.top, top_color2: isDress ? sec("dress") : sec("top"), top_color3: isDress ? ter("dress") : ter("top"),
    pants_color: isDress ? null : outfit.bottom, pants_color2: sec("bottom"), pants_color3: ter("bottom"),
    shoes_color: outfit.shoes, shoes_color2: sec("shoes"), shoes_color3: ter("shoes"),
    socks_color: outfit.socks, socks_color2: sec("socks"), socks_color3: ter("socks"),
    belt_color: outfit.belt, belt_color2: sec("belt"), belt_color3: ter("belt"),
    jacket_color: outfit.jacket, jacket_color2: sec("jacket"), jacket_color3: ter("jacket"),
    hat_color: outfit.hat, hat_color2: sec("hat"), hat_color3: ter("hat"),
    tie_color: outfit.tie, tie_color2: sec("tie"), tie_color3: ter("tie"),
    collant_color: outfit.collant, borsa_color: outfit.bag, gioielli_color: outfit.jewels,
  };
  const bottomIsSkirt = female && !isDress && av.bottomType === "gonna";
  const toOld = (p) => (p === "bottom" ? "pants" : p);
  const mainTones = useMemo(() => {
    const seen = new Set(); const out = [];
    for (const p of ["dress", "top", "bottom", "jacket", "shoes"]) {
      const c = outfit[p]; const cat = ALL_COLORS[c]?.category;
      if (c && VIVID.has(cat) && !seen.has(cat)) { seen.add(cat); out.push(c); }
    }
    return out;
  }, [outfit]);

  // ── Risultato: riquadri dei capi e pannelli della fisarmonica ──
  const resultPieces = useMemo(() => (s.step !== "result" ? [] : RESULT_ORDER.filter((p) => applies(p, ctx) && !locked.includes(p)
    && (isRequired(p, ctx) || outfit[p] || strictOptions(p, ctx, chosen).length))), [s.step, ctx, chosen, outfit, locked.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const missing = resultPieces.filter((p) => isRequired(p, ctx) && !outfit[p]);
  const isSuggested = (p) => !!outfit[p] && !locked.includes(p) && !(p in chosen);
  const tileOf = (p) => ({
    key: p,
    label: p === "top" && (outfit.top || avLocks.topType) ? (avFull.topType === "tshirt" ? "Maglietta" : "Camicia") : p === "dress" ? "Vestito" : pieceLabel(p, ctx),
    icon: p === "bottom" && bottomIsSkirt ? "skirt" : p === "top" ? (avFull.topType === "tshirt" ? "👕" : "👔") : p === "hat" && outfit.hat ? hatOptions().find((h) => h.key === avFull.hatStyle)?.icon || ICONS.hat
      : p === "shoes" ? shoeOption(avFull.shoeType, SHOE_LABELS).icon : ICONS[p],
    colors: outfit[p] ? [outfit[p], sec(p), ter(p)].filter(Boolean) : [],
    none: outfit[p] === null, suggested: isSuggested(p),
    status: outfit[p] === null ? NONE_LABELS[p] : isRequired(p, ctx) ? "Da scegliere" : "Facoltativo",
  });
  // prima dei colori: il tipo di capo (per le scarpe decide anche quali colori esistono)
  const typeOptions = (p) => {
    if (p === "top") return avLocks.topType ? null : topTypePick();
    if (p === "shoes") return shoeChoices.length > 1 && <ChoiceGroup label="Tipo di scarpe" value={avFull.shoeType} onChange={(v) => setAv({ shoeType: v })} options={shoeChoices.map((k) => shoeOption(k, SHOE_LABELS))} />;
    if (p === "hat") return <ChoiceGroup label="Stile cappello" value={outfit.hat === null ? "none" : avFull.hatStyle}
      onChange={(v) => { if (v === "none") dispatch({ type: "primary", piece: "hat", value: null });
        else { setAv({ hatStyle: v }); if (outfit.hat === null) dispatch({ type: "primary", piece: "hat", value: undefined }); } }}
      options={[{ key: "none", label: "Senza cappello", icon: "noHat" }, ...hatOptions()]} />;
    if (p === "bottom") return female && !locked.includes("bottom") && <ChoiceGroup label="Parte inferiore" value={avFull.bottomType} onChange={(v) => setAv({ bottomType: v })}
      options={[{ key: "pants", label: "👖 Pantalone" }, { key: "gonna", label: "👗 Gonna" }]} />;
    return null;
  };
  // dopo il colore: come lo indossi
  const wearOptions = (p) => outfit[p] && (
    <>
      {p === "top" && !avLocks.topSleeves && <ChoiceGroup label="Maniche" value={avFull.topSleeves} onChange={(v) => setAv({ topSleeves: v })}
        options={[{ key: "long", label: "Lunghe" }, { key: "short", label: "Corte" }, { key: "sleeveless", label: "Canotta" }]} />}
      {p === "jacket" && <ChoiceGroup label="Giacca" value={avFull.jacketOpen ? "open" : "closed"} onChange={(v) => setAv({ jacketOpen: v === "open" })}
        options={[{ key: "closed", label: "Chiusa" }, { key: "open", label: "Aperta" }]} />}
      {p === "bottom" && !bottomIsSkirt && !avLocks.pantsLength && <ChoiceGroup label="Pantalone" value={avFull.pantsLength} onChange={(v) => setAv({ pantsLength: v })}
        options={[{ key: "long", label: "Lungo" }, { key: "short", label: "Corto" }]} />}
      {p === "shoes" && avFull.shoeType === "decollete" && <ChoiceGroup label="Punta scarpa" value={avFull.heelOpen} onChange={(v) => setAv({ heelOpen: v })}
        options={[{ key: "closed", label: "Chiusa" }, { key: "open", label: "Aperta" }]} />}
      {fitPicker(p, false, false)}
    </>
  );
  // capo di partenza: il colore si cambia tornando al suo passo, perché tutto il resto dipende da lui
  const basePanel = (p) => (
    <>
      {typeOptions(p)}
      <button type="button" onClick={() => goTo(isDress ? "dress" : p === g1 ? "color1" : "color2")}
        className="w-full flex items-center gap-3 p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-left">
        <MultiDot colors={[outfit[p], sec(p), ter(p)]} className="w-9 h-9 shadow-sm" />
        <span className="flex-1 min-w-0 font-semibold text-gray-800">{[outfit[p], sec(p), ter(p)].filter(Boolean).map((c) => ALL_COLORS[c]?.label).join(" + ")}</span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 pr-1"><Pencil className="w-3.5 h-3.5" /> Cambia</span>
      </button>
      {wearOptions(p)}
    </>
  );
  const piecePanel = (p) => {
    const rest = Object.fromEntries(Object.entries(chosen).filter(([k]) => k !== p));
    const others = Object.keys(rest).filter((k) => rest[k]);
    const bicolor = !NO_BICOLOR.has(p);
    // secondo e terzo colore: anche loro non devono chiudere la strada ai capi ancora da scegliere
    const accents = (idx) => {
      if (!bicolor || !outfit[p] || (idx === 1 && !s.second[p])) return [];
      const list = accentOptions(p, idx, ctx, { ...rest, [p]: outfit[p] }, others);
      const safe = list.filter((c) => canComplete({ ...ctx, multi: { ...ctx.multi, [p]: idx ? [s.second[p], c] : [c] } }, { ...rest, [p]: outfit[p] }));
      return safe.length ? safe : list;
    };
    const n = extraColors(s.colorType[p] || "solid");
    return (
      <>
        {typeOptions(p)}
        <AccessoryResult
          key={p}
          label={pieceLabel(p, ctx)}
          colors={openOptions(p, ctx, chosen)}
          selectedColor={outfit[p]} suggested={isSuggested(p)}
          basis={others.map((k) => `${tileOf(k).label} ${ALL_COLORS[rest[k]]?.label}`).join(", ")}
          onSelect={(c) => dispatch({ type: "primary", piece: p, value: c })}
          optional={!isRequired(p, ctx)}
          noneLabel={NONE_LABELS[p]}
          allowBicolor={bicolor}
          colorMode={s.colorType[p] || "solid"}
          onColorMode={(m) => dispatch({ type: "multiMode", piece: p, value: m })}
          selectedSecondary={bicolor ? sec(p) : null}
          onSelectSecondary={(c) => dispatch({ type: "secondary", piece: p, value: c })}
          secondOptions={n >= 1 ? accents(0) : []}
          selectedThird={bicolor ? ter(p) : null}
          onSelectThird={(c) => dispatch({ type: "tertiary", piece: p, value: c })}
          thirdOptions={n >= 2 ? accents(1) : []}
        />
        {wearOptions(p)}
      </>
    );
  };

  function saveFavorite() {
    try {
      // i colori si salvano come codici (es. "blu_navy"): così i preferiti mostrano pallini e nomi nella lingua scelta
      const cols = (p) => (outfit[p] ? [outfit[p], sec(p), ter(p)].filter(Boolean) : null);
      const colors = {};
      for (const p of ["hat", "jacket", isDress ? "dress" : "top", "tie", "belt", ...(isDress ? [] : ["bottom"]), female ? "collant" : "socks", "shoes", "bag", "jewels"]) {
        const c = cols(p); if (c) colors[p] = c;
      }
      const fav = {
        v: 2, id: Date.now(), created_date: new Date().toISOString(),
        occasion: s.occasion, gender: s.gender, time_slot: s.timeSlot, dress: isDress, bottom: bottomIsSkirt ? "gonna" : "pants",
        top_type: isDress ? null : av.topType, colors,
      };
      saveFavorites([fav, ...loadFavorites()]);
      dispatch({ type: "saved" });
      toast.success("Outfit salvato nei Preferiti");
    } catch {
      toast.error("Non è stato possibile salvare. Riprova.");
    }
  }

  const shareData = () => ({
    title: [{ formale: "Formale", semiformale: "Business", casual: "Casual" }[s.occasion], { giorno: "Giorno", sera: "Sera", misto: "Versatile" }[s.timeSlot]].filter(Boolean).join(" · "),
    pieces: ["jacket", isDress ? "dress" : "top", "tie", "belt", ...(isDress ? [] : ["bottom"]), female ? "collant" : "socks", "shoes", "bag", "hat", "jewels"].filter((p) => outfit[p])
      .map((p) => ({ label: { jacket: "Giacca", dress: "Vestito", top: av.topType === "tshirt" ? "Maglietta" : "Camicia", tie: "Cravatta", belt: "Cintura", bottom: bottomIsSkirt ? "Gonna" : "Pantalone",
        socks: "Calzini", collant: "Collant", shoes: "Scarpe", bag: "Borsa", hat: "Cappello", jewels: "Gioielli" }[p], colors: [outfit[p], sec(p), ter(p)].filter(Boolean) })),
    avatar: { outfit: preview, options: avFull, gender: s.gender, isDressMode: isDress },
  });

  // ── Componenti di passo ──
  function renderColorStep(step) {
    const piece = pieceFor[step];
    const type = s.colorType[piece] || "solid";
    const n = extraColors(type);
    const opts = colorStepOptions(step);
    const primary = s.outfit[piece];
    const label = step === "dress" ? "Vestito" : pieceLabel(piece, ctx);
    const before = step === "color2" ? [g1] : [];
    const noWhite = (c) => !(isDress && s.occasion === "formale" && ["bianco", "avorio", "panna", "crema", "champagne", "perla"].includes(c));
    const accents = (idx) => accentOptions(piece, idx, ctx, s.outfit, before).filter(noWhite);
    const prevColors = step === "color2" && g1 && s.outfit[g1] ? [s.outfit[g1], s.second[g1], (s.third || {})[g1]].filter(Boolean).map((c) => ALL_COLORS[c]?.label).join(" + ") : null;
    return (
      <div className="space-y-5">
        <h2 className="text-xl font-bold text-gray-900 text-center">{label}: quanti colori ha?</h2>
        <ColorTypeSelector value={type} onChange={(t) => dispatch({ type: "colorType", piece, value: t })} />
        {fitPicker(piece, true)}
        <div className="text-center">
          <p className="text-sm text-gray-500">
            {n ? "Scegli il colore dominante" : "Scegli il colore"}
            {prevColors && <> abbinabile a <span className="font-semibold text-gray-700">{prevColors}</span></>}
          </p>
          {n > 0 && <p className="text-xs text-gray-400 mt-1">È il colore che copre la parte più grande del capo (circa il {n === 2 ? "60" : "65"}%).</p>}
        </div>
        {opts.length === 0 ? (
          <p className="text-center text-sm text-gray-400 py-6">Nessun abbinamento disponibile: torna indietro e cambia il colore precedente.</p>
        ) : n > 0 ? (
          <ColorSequence key={`${piece}-${type}`} size="md" steps={[
            { title: "Colore dominante", options: opts, value: primary, onPick: (c) => dispatch({ type: "primary", piece, value: c }) },
            { title: "Secondo colore", options: primary ? accents(0) : [], value: s.second[piece], onPick: (c) => dispatch({ type: "secondary", piece, value: c }) },
            ...(n >= 2 ? [{ title: "Terzo colore", options: primary && s.second[piece] ? accents(1) : [], value: (s.third || {})[piece], onPick: (c) => dispatch({ type: "tertiary", piece, value: c }) }] : []),
          ]} />
        ) : (
          <ColorFamilies key={piece} list={opts} size="md" isOn={(c) => primary === c} onPick={(c) => dispatch({ type: "primary", piece, value: c })} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page">
      {askReset && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-end sm:items-center justify-center p-4" onClick={() => setAskReset(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="reset-title" onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-5 mb-20 sm:mb-0">
            <h3 id="reset-title" className="text-base font-bold text-gray-900">Vuoi ricominciare da capo?</h3>
            <p className="text-sm text-gray-500 mt-1">Le scelte di questo outfit verranno azzerate. Gli outfit salvati nei Preferiti restano.</p>
            <div className="mt-5 flex gap-3 justify-end">
              <button type="button" autoFocus onClick={() => setAskReset(false)}
                className="min-h-[44px] px-4 rounded-full text-sm font-semibold text-gray-700 border border-gray-200 hover:bg-gray-50">Continua</button>
              <button type="button" onClick={() => { setAskReset(false); doReset(); }}
                className="min-h-[44px] px-4 rounded-full text-sm font-semibold text-white bg-gray-900 hover:bg-gray-700">Ricomincia da capo</button>
            </div>
          </div>
        </div>
      )}
      {/* Intestazione grande solo nella prima schermata: nei passi successivi si parte dalla barra di avanzamento */}
      {/* Fascia compatta solo nella prima schermata (il logo è già nell'intestazione): a sinistra cosa fa l'app, a destra tre numeri chiave */}
      {!s.mode && <div className="bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 text-snow">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold leading-snug">Abbina i colori come un sarto</h1>
            <p className="text-ink-300 text-xs leading-snug mt-1">Le regole dei sarti e dei consulenti d'immagine, applicate a ogni capo del tuo outfit.</p>
          </div>
          <ul className="shrink-0 space-y-2 text-sm font-semibold text-snow">
            <li className="flex items-center gap-2"><span className="text-2xl leading-none" aria-hidden="true"><Ico e="🎨" /></span>80+ colori</li>
            <li className="flex items-center gap-2"><span className="text-2xl leading-none" aria-hidden="true"><Ico e="📏" /></span>20+ regole di stile</li>
            <li className="flex items-center gap-2"><span className="text-2xl leading-none" aria-hidden="true"><Ico e="🧍" /></span>Anteprima 3D</li>
          </ul>
        </div>
      </div>}

      {!s.mode ? (
        <div className="max-w-2xl mx-auto px-4 py-8 pb-28 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 text-center">Come vuoi creare il tuo outfit?</h2>
          {s.gender && (
            <button type="button" onClick={() => {
                try {
                  window.history.replaceState({ ...(window.history.state || {}), sp: "chooser" }, "");
                  window.history.pushState({ ...(window.history.state || {}), sp: s.step, prev: "chooser" }, "");
                } catch { /* ignore */ }
                dispatch({ type: "mode", value: "manual" });
              }}
              className="w-full flex items-center gap-3 p-3 rounded-2xl border-2 border-amber-300 bg-amber-50 text-left active:scale-[0.99] transition-transform">
              <span className="text-2xl" aria-hidden="true">↩️</span>
              <span className="flex-1 min-w-0">
                <span className="block font-semibold text-gray-900">Riprendi l'abbinamento in corso</span>
                <span className="block text-xs text-gray-600">{s.step === "result" ? "Il tuo outfit è pronto" : `Eri al passo: ${STEP_LABELS[s.step] || ""}`}</span>
              </span>
            </button>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button type="button" onClick={() => {
                try {
                  window.history.replaceState({ ...(window.history.state || {}), sp: "chooser" }, "");
                  window.history.pushState({ ...(window.history.state || {}), sp: "gender", prev: "chooser" }, "");
                } catch { /* ignore */ }
                // nuovo abbinamento: si parte da capo (quello a metà si riprende solo con "Riprendi")
                dispatch({ type: "reset" });
                try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
                dispatch({ type: "mode", value: "manual" });
              }}
              className="flex flex-col items-center text-center gap-2 p-6 rounded-2xl border-2 border-ink-900 dark:border-ink-600 bg-ink-900 text-snow shadow-lg active:scale-[0.98] transition-transform">
              <span className="text-4xl inline-flex"><Ico e="⚡" size="1.6em" /></span>
              <span className="text-lg font-bold">Abbinamento veloce</span>
              <span className="text-sm text-ink-300">Scegli i colori del tuo outfit e ti dico cosa sta bene insieme, capo per capo.</span>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-snow/10 px-3 py-1 text-xs font-semibold"><Ico e="⏱️" /> 1 minuto</span>
            </button>
            <Link to="/Suggest"
              className="flex flex-col items-center text-center gap-2 p-6 rounded-2xl border-2 border-gray-200 bg-white text-gray-800 hover:border-gray-400 active:scale-[0.98] transition-all">
              <span className="text-4xl inline-flex"><Ico e="🪄" size="1.6em" /></span>
              <span className="text-lg font-bold">Crea il tuo guardaroba e ti suggerisco l'outfit</span>
              <span className="text-sm text-gray-500">Inserisci una volta i capi che hai: poi scegli occasione e stagione e io abbino i tuoi vestiti.</span>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600"><Ico e="⏱️" /> 5-10 minuti la prima volta, poi un tocco</span>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <Link to="/Wardrobe" className="flex flex-col items-center text-center gap-1 px-2 py-4 rounded-2xl border border-gray-200 bg-white hover:border-gray-400 active:scale-[0.98] transition-all">
              <WardrobeColorIcon className="w-10 h-10" />
              <span><span className="block text-sm font-bold text-gray-800 leading-tight">Il tuo guardaroba</span><span className="block text-xs text-gray-500">Aggiungi i tuoi capi</span></span>
            </Link>
            <button type="button" onClick={openGuide} className="flex flex-col items-center text-center gap-1 px-2 py-4 rounded-2xl border border-gray-200 bg-white hover:border-gray-400 active:scale-[0.98] transition-all">
              <span className="text-[34px] leading-10" aria-hidden="true"><Ico e="▶️" size="1.6em" /></span>
              <span><span className="block text-sm font-bold text-gray-800 leading-tight">Come funziona HueFit?</span><span className="block text-xs text-gray-500">Guida in 1 minuto</span></span>
            </button>
          </div>
          <Link to="/Account?idea=1" className="flex min-h-[64px] items-center justify-center gap-2.5 rounded-2xl border-2 border-amber-200 py-2 bg-amber-50 px-4 text-base font-bold text-gray-800">
            <Ico e="💡" size="2.4em" /> Hai un'idea per migliorare HueFit?
          </Link>
        </div>
      ) : (<>
      {/* Barra in basso (componente unico dell'app) */}
      {s.mode && <BottomBar hideBack={!(s.step === "gender" && s.mode) && !prevStep}
        back={() => {
          if (s.step === "gender" && s.mode) {
            if (window.history.state?.prev === "chooser") window.history.back();
            else dispatch({ type: "mode", value: null });
            return;
          }
          const h = window.history.state;
          if (h?.sp === s.step && h?.prev === prevStep) window.history.back();
          else goTo(prevStep, { replace: true });
        }}
        action={s.step !== "result" ? { label: nextLabel, icon: ArrowRight, onClick: () => canNext && goTo(nextStep), disabled: !canNext } : null} />}

      <div className="max-w-2xl mx-auto px-4 py-8 pb-44 sm:pb-28">
        <StepIndicator steps={stepItems.filter((it) => it.key !== "result")} currentStep={stepIndex} onJump={(k) => goTo(k)} />

        <AnimatePresence mode="wait">
          <motion.div key={s.step} {...fadeVariant}>
            {s.step === "gender" && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 text-center">Sei uomo o donna?</h2>
                <GenderSelector value={s.gender} onChange={(v) => dispatch({ type: "gender", value: v })} />
              </div>
            )}

            {s.step === "time" && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 text-center">Quando indosserai l'outfit?</h2>
                <TimeSlotSelector value={s.timeSlot} onChange={(v) => dispatch({ type: "time", value: v })} />
              </div>
            )}

            {s.step === "occasion" && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 text-center">Per quale occasione?</h2>
                <div className="space-y-3">
                  {["formale", "semiformale", "casual"].map((o) => (
                    <OccasionCard key={o} type={o} selected={s.occasion === o} onClick={() => dispatch({ type: "occasion", value: o })} />
                  ))}
                </div>
                {female && s.occasion && (
                  <div className="mt-4" ref={womanTypeRef}>
                    <p className="text-sm font-bold text-gray-700 mb-3">Che tipo di outfit hai in mente?</p>
                    <WomanGarmentType value={s.outfitType} onChange={(v) => dispatch({ type: "outfitType", value: v })} />
                    {!s.outfitType && <p className="text-xs text-gray-400 text-center mt-3">Scegli il tipo di outfit per continuare</p>}
                  </div>
                )}
              </div>
            )}

            {s.step === "garments" && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 text-center">Scegli 2 capi da cui partire</h2>
                <GarmentChoice
                  selected={s.start.map(toOld)}
                  onSelect={(list) => dispatch({ type: "start", value: list.map((p) => (p === "pants" ? "bottom" : p)) })}
                  female={female}
                  bottomType={av.bottomType}
                  onBottomTypeChange={(v) => dispatch({ type: "avatar", value: { ...av, bottomType: v } })}
                />
              </div>
            )}

            {(s.step === "color1" || s.step === "color2" || s.step === "dress") && renderColorStep(s.step)}

            {s.step === "result" && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-xl font-bold text-gray-900">Ecco il tuo outfit! <Ico e="🎨" /></h2>
                  <p className="text-sm text-gray-500 mt-1">Tocca un capo per sceglierne il colore, nell'ordine che vuoi: solo le tue scelte aggiornano gli altri capi.</p>
                </div>

                <section>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">I tuoi capi di partenza</h4>
                  <PieceTiles items={locked.map(tileOf)} open={openPiece} onOpen={setOpenPiece} renderPanel={basePanel} />
                </section>

                <section>
                  <h4 ref={completeRef} className="scroll-mt-20 text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Completa l'outfit</h4>
                  <PieceTiles items={resultPieces.map(tileOf)} open={openPiece} onOpen={setOpenPiece} renderPanel={piecePanel}
                    onDone={backToComplete} />
                  {(missing.length > 0 || s.autofill) && (
                    <div className="mt-3 rounded-2xl bg-gray-100 p-3 flex items-center gap-3">
                      <p className="flex-1 min-w-0 text-xs text-gray-600">
                        {s.autofill ? "I colori consigliati si adattano da soli alle tue scelte." : `Da scegliere: ${missing.map((p) => tileOf(p).label).join(", ")}`}
                      </p>
                      <button type="button" onClick={() => dispatch({ type: "autofill", value: !s.autofill })}
                        className="shrink-0 min-h-[44px] px-4 rounded-full border border-gray-300 bg-white text-xs font-semibold text-gray-900 active:scale-95 transition-transform">
                        {s.autofill ? "Togli i consigliati" : <><Ico e="✨" /> Completa tu</>}
                      </button>
                    </div>
                  )}
                </section>

                <OutfitAvatar outfit={preview} options={avFull} gender={s.gender} isDressMode={isDress}
                  aside={<OutfitPreview compact outfit={preview} isDressMode={isDress} isFemale={female}
                    bottomLabel={bottomIsSkirt ? "Gonna" : "Pantalone"} topLabel={av.topType === "tshirt" ? "Maglietta" : "Camicia"} />} />

                <OutfitExplanation
                  occasion={s.occasion}
                  garment1={toOld(g1)} garment2={toOld(g2)}
                  firstColor={{ primary: outfit[g1], secondary: s.second[g1] || null, third: ter(g1) }}
                  secondColor={{ primary: outfit[g2], secondary: s.second[g2] || null, third: ter(g2) }}
                  topColor={outfit.top} pantsColor={outfit.bottom} jacketColor={outfit.jacket} shoesColor={outfit.shoes}
                  selectedAccessories={{ shoes: outfit.shoes, belt: outfit.belt, socks: outfit.socks, jacket: outfit.jacket, tie: outfit.tie, collant: outfit.collant, borsa: outfit.bag, gioielli: outfit.jewels }}
                  isDressMode={isDress}
                  dressColor={{ primary: outfit.dress, secondary: s.second.dress || null, third: ter("dress") }}
                  gender={s.gender} topType={av.topType} bottomIsSkirt={bottomIsSkirt}
                />

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                  <p className="font-semibold mb-1"><Ico e="💡" /> Il codice di stile di questo outfit</p>
                  <p className="text-amber-700 mb-3 text-xs">{getFashionRule(s.gender, isDress, s.occasion)} Tocca una regola per leggerla.</p>
                  <ul className="space-y-0.5 mb-3">
                    {[...appliedRules({ ...ctx }, outfit), ...(fitHas.top || fitHas.bottom ? [fitRule(avFull, s.occasion, fitHas)] : [])].map((r) => (
                      <li key={r.id}>
                        <details className="group">
                          <summary className="flex gap-2 items-start cursor-pointer list-none min-h-[32px] py-1">
                            <span aria-hidden="true" className="text-amber-500">✓</span>
                            <span className="flex-1 font-semibold">{r.title}</span>
                            <span aria-hidden="true" className="text-amber-500 transition-transform group-open:rotate-180">⌄</span>
                          </summary>
                          <p className="pl-6 pb-1 text-amber-700">{r.text}</p>
                        </details>
                      </li>
                    ))}
                  </ul>
                  {mainTones.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-2">Le tue tonalità principali:</p>
                      <div className="flex flex-wrap gap-3">
                        {mainTones.map((c) => (
                          <div key={c} className="flex flex-col items-center gap-1">
                            <div className="w-10 h-10 rounded-full shadow-sm border border-amber-200" style={{ backgroundColor: ALL_COLORS[c]?.hex }} />
                            <span className="text-[10px] text-amber-700 text-center w-14 leading-tight">{ALL_COLORS[c]?.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <ShareOutfit getData={shareData}
                  className="w-full min-h-[56px] flex items-center justify-center gap-2 px-3 rounded-2xl border-2 border-sky-200 bg-sky-50 text-sky-900 text-base font-semibold shadow-sm transition active:scale-[0.98]">
                  <Share2 className="w-5 h-5" /> Condividi l'outfit
                </ShareOutfit>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button type="button" onClick={saveFavorite} disabled={s.saved}
                    className="min-h-[76px] flex flex-col items-center justify-center gap-1.5 px-2 rounded-2xl bg-gray-900 hover:bg-gray-800 text-white text-base font-semibold leading-tight shadow-sm transition active:scale-95 disabled:opacity-50">
                    <Heart className="w-6 h-6" fill={s.saved ? "currentColor" : "none"} /> {s.saved ? "Salvato" : "Salva nei Preferiti"}
                  </button>
                  <button type="button" onClick={() => doReset(true)}
                    className="min-h-[76px] flex flex-col items-center justify-center gap-1.5 px-2 rounded-2xl border-2 border-gray-200 bg-white text-gray-900 hover:bg-gray-50 text-base font-semibold leading-tight shadow-sm transition active:scale-95">
                    <RotateCcw className="w-6 h-6" /> Nuova configurazione
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      </>)}
    </div>
  );
}
