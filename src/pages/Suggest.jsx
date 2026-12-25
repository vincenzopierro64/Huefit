import { useMemo, useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Sparkles, RefreshCw, ChevronDown, ChevronUp, Heart, Check, MapPin, Loader2, Share2 } from "lucide-react";
import BottomBar from "@/components/BottomBar";
import WardrobeIcon from "@/components/WardrobeIcon";
import { ALL_COLORS } from "@/components/colorEngine";
import ChoiceGroup from "@/components/ChoiceGroup";
import CenteredBlock from "@/components/CenteredBlock";
import { MultiDot } from "@/components/AccessoryResult";
import OutfitAvatar from "@/components/OutfitAvatar";
import OutfitPreview from "@/components/OutfitPreview";
import { appliedRules, shoeStyleOf } from "@/engine/style";
import { suggest, closest, PALETTES, TEMPS, OCCASIONS, TIMESLOTS, SEASONS_SUGGEST, SEASON_OF_MONTH } from "@/engine/suggest";
import { useWardrobe, setAvailable, setAllAvailable, loadWardrobe, setWorn, today } from "@/lib/wardrobe";
import { loadFavorites, saveFavorites } from "@/lib/favorites";
import { toast } from "sonner";
import { itemName } from "@/pages/Wardrobe";
import { todayWeather, weatherAuto, setWeatherAuto } from "@/lib/weather";
import { Ico, icoNode } from "@/components/Ico";
import ShareOutfit from "@/components/ShareOutfit";

const KEY = "huefit_suggerimento_v1";
const loadPrefs = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
const LABEL = { top: "Top", bottom: "Sotto", jacket: "Giacca", shoes: "Scarpe", dress: "Vestito", belt: "Cintura", socks: "Calzini", tie: "Cravatta", hat: "Cappello", bag: "Borsa" };
const SHOW = ["jacket", "dress", "top", "tie", "belt", "bottom", "socks", "shoes", "bag", "hat"];

function previewOf(items) {
  const c = (p, i) => items[p]?.colors[i] || null;
  const k = (name, p) => ({ [`${name}_color`]: c(p, 0), [`${name}_color2`]: c(p, 1), [`${name}_color3`]: c(p, 2) });
  return { ...(items.dress ? k("top", "dress") : k("top", "top")), ...k("pants", "bottom"), ...k("shoes", "shoes"), ...k("socks", "socks"),
    ...k("belt", "belt"), ...k("jacket", "jacket"), ...k("hat", "hat"), ...k("tie", "tie"), borsa_color: c("bag", 0) };
}

/** Descrizione di un'opzione di colore (tipologia o temperatura), con esempi: pallino + nome */
function PaletteInfo({ p }) {
  // chiuso di base, per tenere corta la pagina: si apre con un tocco
  const [open, setOpen] = useState(false);
  if (!p) return null;
  if (!open) return (
    <button type="button" onClick={() => setOpen(true)} aria-expanded="false"
      className="mt-2 min-h-[36px] inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900">
      <span className="flex -space-x-1" aria-hidden="true">
        {p.examples?.slice(0, 4).map((c) => <span key={c} className="w-3.5 h-3.5 rounded-full border border-white" style={{ background: ALL_COLORS[c]?.hex }} />)}
      </span>
      Cosa significa? Vedi esempi
      <ChevronDown className="w-3.5 h-3.5" />
    </button>
  );
  return (
    <div className="mt-3 rounded-xl bg-gray-50 border border-gray-100 p-3">
      <button type="button" onClick={() => setOpen(false)} aria-expanded="true"
        className="float-right -mt-1 -mr-1 min-h-[32px] px-1 inline-flex items-center gap-1 text-xs font-semibold text-gray-500">Chiudi <ChevronUp className="w-3.5 h-3.5" /></button>
      <p className="text-sm text-gray-700 leading-snug">{p.text}</p>
      {p.examples?.length > 0 && (
        <>
          <p className="text-[11px] font-medium text-gray-500 mt-2.5 mb-1.5">{p.exLabel || "Esempi di colori"}</p>
          <div className="flex flex-wrap gap-1.5">
            {p.examples.map((c) => (
              <span key={c} className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-white border border-gray-200 text-xs text-gray-700">
                <span className="w-4 h-4 rounded-full border border-black/10 shrink-0" style={{ background: ALL_COLORS[c]?.hex }} aria-hidden="true" />
                {ALL_COLORS[c]?.label}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function Suggest() {
  const w = useWardrobe();
  const saved = loadPrefs();
  const [cfg, setCfg] = useState({ occasion: "casual", timeSlot: "giorno", season: SEASON_OF_MONTH(new Date().getMonth()), palette: "any", temp: "any", ...saved });
  const [res, setRes] = useState(null);
  const [idx, setIdx] = useState(0);
  const top = useRef(null);
  const set = (patch) => { const n = { ...cfg, ...patch }; setCfg(n); setRes(null); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* */ } };
  const gender = w.gender;

  // Meteo di oggi: sceglie la stagione dei capi (e le maniche corte se fa caldo)
  const [meteo, setMeteo] = useState(null);
  const [meteoBusy, setMeteoBusy] = useState(false);
  const loadMeteo = async (manual) => {
    setMeteoBusy(true);
    try {
      const m = await todayWeather();
      setMeteo(m); setWeatherAuto(true);
      if (m.season !== cfg.season) set({ season: m.season });
    } catch (e) {
      if (manual) toast(e.message === "denied" ? "Posizione non concessa: scegli la stagione a mano." : e.message === "net" ? "Meteo non disponibile in questo momento. Riprova più tardi." : "Non riesco a trovare la posizione. Scegli la stagione a mano.");
      if (e.message === "denied") setWeatherAuto(false);
    } finally { setMeteoBusy(false); }
  };
  useEffect(() => { if (weatherAuto()) loadMeteo(false); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [done, setDone] = useState({}); // per outfit: salvato / indossato
  const curKey = (o) => Object.values(o.items).map((x) => x.id).sort().join("|");
  const saveFav = () => {
    const colors = {};
    for (const [p, it] of Object.entries(cur.items)) colors[p] = it.colors;
    const fav = { v: 2, id: Date.now(), created_date: new Date().toISOString(), from: "wardrobe",
      occasion: cfg.occasion, gender, time_slot: cfg.timeSlot, dress: !!cur.items.dress,
      bottom: cur.items.bottom?.sub === "gonna" ? "gonna" : "pants", top_type: cur.items.top?.sub || null, colors };
    saveFavorites([fav, ...loadFavorites()]);
    setDone((d) => ({ ...d, [curKey(cur)]: { ...d[curKey(cur)], fav: true } }));
    toast.success("Outfit salvato nei Preferiti");
  };
  const wear = () => {
    setWorn(Object.values(cur.items).map((x) => x.id));
    setDone((d) => ({ ...d, [curKey(cur)]: { ...d[curKey(cur)], worn: true } }));
    toast.success("Segnato come indossato oggi", { description: "Nei prossimi giorni ti propongo prima gli altri capi." });
  };
  const run = () => { setRes(suggest(w.items, { gender, ...cfg })); setIdx(0); setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth" }), 50); };
  const cur = res?.outfits[idx % Math.max(1, res.outfits.length)];
  const off = w.items.filter((i) => i.unavailable);
  // Capo non disponibile: si sostituisce solo quello, tenendo il più possibile gli altri capi
  const unavailable = (piece, it) => {
    setAvailable(it.id, false);
    const keep = Object.fromEntries(Object.entries(cur.items).filter(([p]) => p !== piece));
    const r = suggest(loadWardrobe().items, { gender, ...cfg });
    if (!r.outfits.length) { setRes(r); toast(`${itemName(it)} segnato come non disponibile`); return; }
    const i = closest(r.outfits, keep);
    const next = r.outfits[i];
    const changed = Object.entries(keep).filter(([p, x]) => next.items[p]?.id !== x.id).map(([p]) => LABEL[p].toLowerCase());
    setRes(r); setIdx(i);
    const nm = (x) => `${itemName(x)} ${x.colors.map((c) => ALL_COLORS[c]?.label).join(" + ")}`;
    toast(next.items[piece] ? `Al posto di ${nm(it)}: ${nm(next.items[piece])}` : `${nm(it)} tolto dall'outfit`,
      { description: changed.length ? `Per restare abbinato ho cambiato anche: ${changed.join(", ")}.` : "Gli altri capi restano uguali." });
  };
  // Maniche: d'estate non sono obbligatorie le corte (la sera può fare fresco).
  // Propongo corte solo per un casual estivo di giorno; si possono sempre cambiare.
  const defSleeves = meteo && meteo.max >= 25 && cfg.timeSlot !== "sera" ? "short" : cfg.season === "estate" && cfg.occasion === "casual" && cfg.timeSlot === "giorno" ? "short" : "long";
  const [sleevesPick, setSleeves] = useState(null);
  useEffect(() => setSleeves(null), [cfg.season, cfg.occasion, cfg.timeSlot]);
  const sleeves = sleevesPick || defSleeves;
  const avatarOpts = useMemo(() => {
    if (!cur) return null;
    const it = cur.items, shoeType = it.shoes?.sub || "sneakers";
    return { topType: it.top?.sub || "shirt", topSleeves: sleeves, jacketOpen: true,
      hatStyle: "fedora", pantsLength: "long", shoeType, ...shoeStyleOf(shoeType), heelOpen: "closed", bottomType: it.bottom?.sub === "gonna" ? "gonna" : "pants",
      topFit: it.top?.fit || "regolare", bottomFit: it.bottom?.fit || "regolare", jacketFit: it.jacket?.fit || "regolare" };
  }, [cur, sleeves]);

  const shareData = () => ({
    title: [OCCASIONS.find((o) => o.key === cfg.occasion), TIMESLOTS.find((o) => o.key === cfg.timeSlot)].map((o) => o?.label.replace(/^\S+\s/, "")).filter(Boolean).join(" · "),
    pieces: SHOW.filter((p) => cur.items[p]).map((p) => ({ label: itemName(cur.items[p]), colors: cur.items[p].colors })),
    avatar: { outfit: previewOf(cur.items), options: avatarOpts, gender, isDressMode: !!cur.items.dress },
  });

  if (!gender || w.items.length < 3) return (
    <CenteredBlock>
      <WardrobeIcon className="w-14 h-14 mx-auto text-gray-300" />
      <h1 className="text-xl font-bold text-gray-900">Prima riempi il guardaroba</h1>
      <p className="text-sm text-gray-500">Per suggerirti un outfit servono i tuoi capi: almeno un top, un pantalone o una gonna e un paio di scarpe.</p>
      <Link to="/Wardrobe" className="inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-gray-900 px-8 font-semibold text-white">Vai al guardaroba</Link>
      <BottomBar />
    </CenteredBlock>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-40 space-y-5">
      <BottomBar action={cur && res.outfits.length > 1
        ? { label: "Altro suggerimento", icon: RefreshCw, iconLeft: true, onClick: () => { setIdx((i) => i + 1); top.current?.scrollIntoView({ behavior: "smooth" }); } }
        : { label: "Suggeriscimi", icon: Sparkles, iconLeft: true, onClick: run }} />
      <div className="text-center">
        <h1 className="text-xl font-bold text-gray-900">Ti suggerisco l'outfit <Ico e="🪄" /></h1>
        <p className="text-sm text-gray-500 mt-1">Scelgo tra i {w.items.length} capi del tuo guardaroba solo quelli che stanno bene insieme.</p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
        <div>
          <ChoiceGroup label="Occasione" value={cfg.occasion} onChange={(v) => set({ occasion: v })} options={OCCASIONS} />
          <PaletteInfo p={OCCASIONS.find((o) => o.key === cfg.occasion)} />
        </div>
        <div>
          <ChoiceGroup label="Fascia oraria" value={cfg.timeSlot} onChange={(v) => set({ timeSlot: v })} options={TIMESLOTS} />
          <PaletteInfo p={TIMESLOTS.find((o) => o.key === cfg.timeSlot)} />
        </div>
        <div>
          <ChoiceGroup label="Stagione" value={cfg.season} onChange={(v) => set({ season: v })} options={SEASONS_SUGGEST} />
          {meteo ? (
            <p className="mt-2 flex items-center gap-2 rounded-xl bg-sky-50 border border-sky-100 px-3 py-2 text-xs text-sky-900">
              <span className="text-lg leading-none" aria-hidden="true">{icoNode(meteo.icon)}</span>
              <span className="flex-1">{`Oggi massima ${meteo.max}° e minima ${meteo.min}°: ${meteo.season === cfg.season ? "stagione scelta in base al meteo" : "hai cambiato la stagione a mano"}`}</span>
            </p>
          ) : (
            <button type="button" onClick={() => loadMeteo(true)} disabled={meteoBusy}
              className="mt-2 min-h-[44px] w-full rounded-xl border border-sky-200 bg-sky-50 px-3 text-sm font-semibold text-sky-900 inline-flex items-center justify-center gap-2">
              {meteoBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
              Scegli in base al meteo di oggi
            </button>
          )}
          <PaletteInfo p={SEASONS_SUGGEST.find((o) => o.key === cfg.season)} />
        </div>
        <div>
          <ChoiceGroup label="Tipologia di colori" value={cfg.palette} onChange={(v) => set({ palette: v })} options={PALETTES} />
          <PaletteInfo p={PALETTES.find((p) => p.key === cfg.palette)} />
        </div>
        <div>
          <ChoiceGroup label="Temperatura dei colori" value={cfg.temp} onChange={(v) => set({ temp: v })} options={TEMPS} />
          <PaletteInfo p={TEMPS.find((t) => t.key === cfg.temp)} />
        </div>
      </div>

      {off.length > 0 && (
        <div className="flex items-center gap-3 bg-gray-100 rounded-2xl px-4 py-3 text-sm text-gray-600">
          <span className="flex-1"><Ico e="🧺" /> {off.length === 1 ? "1 capo non disponibile" : `${off.length} capi non disponibili`} (da lavare, da stirare…): non li suggerisco.</span>
          <button type="button" onClick={() => { setAllAvailable(); setRes(null); toast("Tutti i capi sono di nuovo disponibili"); }}
            className="shrink-0 min-h-[40px] px-3 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-800">Rendi disponibili</button>
        </div>
      )}
      <div ref={top} className="scroll-mt-16" />
      {res && !cur && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800">
          <p>{res.reason}</p>
          <Link to="/Wardrobe" className="inline-block mt-2 font-semibold underline">Aggiungi capi al guardaroba</Link>
        </div>
      )}
      {cur && (
        <>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Il tuo outfit</h2>
              <span className="text-xs text-gray-500">{(idx % res.outfits.length) + 1} di {res.outfits.length}</span>
            </div>
            <ul className="divide-y divide-gray-100">
              {SHOW.filter((p) => cur.items[p]).map((p) => {
                const it = cur.items[p];
                return (
                  <li key={p} className="flex items-center gap-3 py-2.5">
                    <MultiDot colors={it.colors} className="w-8 h-8 shadow-sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">{LABEL[p]}</p>
                      <p className="font-semibold text-gray-800 leading-snug">{itemName(it)} · {it.colors.map((c) => ALL_COLORS[c]?.label).join(" + ")}</p>
                    </div>
                    <button type="button" onClick={() => unavailable(p, it)}
                      className="shrink-0 min-h-[36px] px-2.5 rounded-lg border border-gray-200 bg-gray-50 text-[11px] font-semibold text-gray-600 hover:bg-gray-100 leading-tight">
                      Non disponibile
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="grid grid-cols-2 gap-2 mt-3">
              <button type="button" onClick={saveFav} disabled={done[curKey(cur)]?.fav}
                className="min-h-[48px] rounded-xl border border-gray-200 bg-white px-2 text-sm font-semibold text-gray-800 inline-flex items-center justify-center gap-1.5 disabled:opacity-60">
                <Heart className={`w-4 h-4 shrink-0 ${done[curKey(cur)]?.fav ? "fill-rose-500 text-rose-500" : "text-rose-500"}`} />
                {done[curKey(cur)]?.fav ? "Salvato" : "Salva nei preferiti"}
              </button>
              <button type="button" onClick={wear} disabled={done[curKey(cur)]?.worn || Object.values(cur.items).every((x) => x.worn === today())}
                className="min-h-[48px] rounded-xl border border-gray-200 bg-white px-2 text-sm font-semibold text-gray-800 inline-flex items-center justify-center gap-1.5 disabled:opacity-60">
                <Check className="w-4 h-4 shrink-0 text-emerald-600" />
                {done[curKey(cur)]?.worn || Object.values(cur.items).every((x) => x.worn === today()) ? "Indossato oggi" : "Lo indosso oggi"}
              </button>
              <ShareOutfit getData={shareData}
                className="col-span-2 min-h-[48px] rounded-xl border border-gray-200 bg-white px-2 text-sm font-semibold text-gray-800 inline-flex items-center justify-center gap-1.5">
                <Share2 className="w-4 h-4 shrink-0 text-sky-600" /> Condividi l'outfit
              </ShareOutfit>
            </div>
          </div>

          {cur.items.top && !cur.items.dress && !cur.items.jacket && (
            <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
              <ChoiceGroup label="Maniche del top" value={sleeves} onChange={setSleeves}
                options={[{ key: "long", label: "Lunghe" }, { key: "short", label: "Corte" }]} />
            </div>
          )}
          <OutfitAvatar key={idx} outfit={previewOf(cur.items)} options={avatarOpts} gender={gender} isDressMode={!!cur.items.dress}
            aside={<OutfitPreview compact outfit={previewOf(cur.items)} isDressMode={!!cur.items.dress} isFemale={gender === "donna"}
              bottomLabel={cur.items.bottom?.sub === "gonna" ? "Gonna" : "Pantalone"} topLabel={cur.items.top?.sub === "tshirt" ? "Maglietta" : "Camicia"} />} />

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
            <p className="font-semibold mb-2"><Ico e="💡" /> Perché funziona</p>
            <ul className="space-y-0.5">
              {appliedRules(cur.ctx, cur.outfit).map((r) => (
                <li key={r.id}>
                  <details className="group">
                    <summary className="cursor-pointer list-none py-1 font-medium">• {r.title}</summary>
                    <p className="text-xs text-amber-700 pl-3 pb-1">{r.text}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
