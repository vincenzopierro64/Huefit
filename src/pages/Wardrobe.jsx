import ColorFamilies from "@/components/ColorFamilies";
import GapFinder from "@/components/GapFinder";
import { useMemo, useState } from "react";
import { Plus, Trash2, Pencil, Check, Mic, Square, Loader2 } from "lucide-react";
import { canListen, listen, parseGarment } from "@/lib/garmentSpeech";
import { useEffect, useRef } from "react";
import BottomBar from "@/components/BottomBar";
import WardrobeIcon from "@/components/WardrobeIcon";
import CloudBanner from "@/components/CloudBanner";
import { toast } from "sonner";
import { ALL_COLORS, cleanGarmentColors } from "@/components/colorEngine";
import ColorSequence from "@/components/ColorSequence";
import ChoiceGroup, { Segmented } from "@/components/ChoiceGroup";
import FitPicker from "@/components/FitPicker";
import { MultiDot } from "@/components/AccessoryResult";
import { candidates } from "@/engine/outfit";
import { GenderIcon, shoeOption, pieceIcon, pieceOption } from "@/components/StyleIcons";
import { SHOE_LABELS, shoeTypes, sortColors, FITS } from "@/engine/style";
import { useWardrobe, saveItem, removeItem, setWardrobeGender, setAvailable, piecesFor, PIECES, SEASONS } from "@/lib/wardrobe";

const FIT_LABEL = { aderente: "Aderente", regolare: "Regolare", oversize: "Oversize" };
const NON_GARMENT = ["oro", "argento", "oro_rosa", "perle", "nudo", "nero_velato", "fumo"];

/** Nome leggibile di un capo del guardaroba */
export function itemName(it) {
  if (it.piece === "top") return it.sub === "tshirt" ? "Maglietta" : "Camicia";
  if (it.piece === "bottom") return it.sub === "gonna" ? "Gonna" : "Pantalone";
  if (it.piece === "shoes") return (SHOE_LABELS[it.sub] || "Scarpe").replace(/^\S+\s/, "");
  return PIECES.find((p) => p.key === it.piece)?.short || it.piece;
}
// Nell'elenco il tipo di capo è già nel titolo del gruppo: lo ripeto solo dove il gruppo ne contiene di diversi
// (camicia o t-shirt, pantalone o gonna, tipo di scarpe)
const subName = (it, gender) => (it.piece === "top" || it.piece === "shoes" || (it.piece === "bottom" && gender === "donna") ? itemName(it) : null);

/** Colori proponibili per un tipo di capo (tutte le occasioni) */
function colorsFor(piece, gender, sub) {
  if (["shoes", "belt", "socks"].includes(piece)) {
    const set = new Set();
    for (const occasion of ["formale", "semiformale", "casual"]) for (const timeSlot of ["giorno", "sera"])
      for (const c of candidates(piece, { occasion, timeSlot, gender, shoeType: sub, pantsLength: "long", bottomType: "pants" })) set.add(c);
    return sortColors([...set]);
  }
  return sortColors(cleanGarmentColors(Object.keys(ALL_COLORS)).filter((c) => !NON_GARMENT.includes(c)));
}

const ERR = {
  denied: "Per dettare serve il permesso del microfono: puoi darlo dalle impostazioni del telefono.",
  nomatch: "Non ho sentito niente: tocca di nuovo il microfono e parla dopo il segnale.",
  network: "Il riconoscimento vocale non è raggiungibile: controlla la connessione.",
  unavailable: "Il riconoscimento vocale non è disponibile su questo telefono.",
  error: "Non sono riuscito ad ascoltare: riprova.",
};

/** Dettatura: "camicia celeste, regolare, inverno" → compila i campi del modulo */
function VoiceAdd({ onHeard }) {
  const [state, setState] = useState("idle"); // idle | listening | processing
  const [partial, setPartial] = useState("");
  const stopRef = useRef(null);
  useEffect(() => () => stopRef.current?.(), []);
  const start = () => {
    if (state !== "idle") { stopRef.current?.(); return; }
    setPartial(""); setState("listening");
    stopRef.current = listen({
      onState: (st) => setState(st),
      onPartial: (t) => setPartial(t),
      onResult: (t) => { setState("idle"); setPartial(""); onHeard(t); },
      onError: (e) => { setState("idle"); setPartial(""); toast.error(ERR[e] || ERR.error); },
    });
  };
  const on = state !== "idle";
  return (
    <button type="button" onClick={start} aria-pressed={on}
      className={`w-full flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors ${on ? "border-rose-300 bg-rose-50" : "border-sky-200 bg-sky-50"}`}>
      <span className={`relative w-14 h-14 shrink-0 rounded-full flex items-center justify-center text-snow shadow-md ${on ? "bg-rose-500" : "bg-fixblue-700"}`}>
        {on && <span className="absolute inset-0 rounded-full bg-rose-400 animate-ping opacity-60" />}
        {state === "processing" ? <Loader2 className="relative w-6 h-6 animate-spin" /> : on ? <Square className="relative w-5 h-5" fill="currentColor" /> : <Mic className="relative w-7 h-7" />}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-base font-bold text-gray-900">{on ? (state === "processing" ? "Un attimo…" : "Ti ascolto…") : "Dettalo a voce"}</span>
        <span className="block text-xs text-gray-600 leading-snug">Di' il capo, il colore, la vestibilità e la stagione</span>
        {/* l'esempio resta sempre visibile, anche mentre ascolto */}
        <span className="block text-xs font-semibold text-sky-800 leading-snug mt-0.5">Es. «Camicia celeste, regolare, inverno»</span>
        {on && partial && <span className="block text-sm text-gray-900 italic leading-snug mt-1">«{partial}»</span>}
      </span>
    </button>
  );
}

function Editor({ gender, initial, onClose }) {
  const [it, setIt] = useState(initial);
  const [many, setMany] = useState(false); // più capi insieme: ogni colore scelto diventa un capo
  const [picked, setPicked] = useState([]);
  const [added, setAdded] = useState(0); // capi aggiunti in questa sessione
  const set = (patch) => setIt((x) => ({ ...x, ...patch }));
  const n = it.mode === "tricolor" ? 3 : it.mode === "bicolor" ? 2 : 1;
  const colors = it.colors || [];
  const setColor = (i, c) => { const next = colors.slice(0, i); next[i] = c; set({ colors: next }); };
  const allShoes = useMemo(() => [...new Set(["formale", "semiformale", "casual"].flatMap((o) => shoeTypes(gender, o)))], [gender]);
  const list = it.piece ? colorsFor(it.piece, gender, it.sub) : [];
  const fitKind = it.piece === "jacket" ? "jacket" : it.piece === "bottom" ? (it.sub === "gonna" ? "skirt" : "bottom") : "top";
  const typeDone = it.piece && (it.piece !== "shoes" || it.sub);
  const multi = !it.id && n === 1 && many;
  const ready = typeDone && (multi ? picked.length > 0 : colors.filter(Boolean).length >= n);
  const resetColors = () => { setPicked([]); set({ colors: [] }); };
  const togglePick = (c) => setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));

  const save = () => {
    if (it.id) { saveItem({ ...it, colors: colors.slice(0, n) }); toast.success("Capo aggiornato"); onClose(); return; }
    const sets = multi ? picked.map((c) => [c]) : [colors.slice(0, n)];
    for (const cs of sets) saveItem({ ...it, colors: cs });
    const name = itemName(it);
    toast.success(sets.length > 1 ? `${sets.length} capi aggiunti: ${name}` : `Aggiunto: ${name} · ${sets[0].map((c) => ALL_COLORS[c]?.label).join(" + ")}`,
      { description: "Scegli un altro colore per aggiungerne un altro, oppure tocca Fine." });
    setAdded((a) => a + sets.length);
    resetColors();
    document.getElementById("wardrobe-colors")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const del = () => { removeItem(it.id); toast("Capo eliminato"); onClose(); };
  const [heard, setHeard] = useState(null); // { text, parts[], missing[] }
  const onHeard = (text) => {
    const allowed = piecesFor(gender).map((p) => p.key);
    const r = parseGarment(text, gender, allowed);
    const piece = r.piece || it.piece;
    if (!piece && !r.colors) { setHeard({ text, parts: [], missing: ["tipo di capo", "colore"] }); return; }
    const sub = r.piece ? (r.sub ?? (piece === "top" ? "tshirt" : piece === "bottom" ? "pants" : piece === "shoes" ? null : undefined)) : it.sub;
    const okList = piece ? colorsFor(piece, gender, sub) : [];
    const cols = (r.colors || []).filter((c) => okList.includes(c));
    const refused = (r.colors || []).filter((c) => !okList.includes(c));
    const patch = { ...(r.piece ? { piece, sub, fit: "regolare", colors: [] } : {}) };
    if (r.fit && ["top", "bottom", "jacket"].includes(piece)) patch.fit = r.fit;
    if (r.seasons) patch.seasons = r.seasons;
    if (cols.length) { patch.colors = cols; patch.mode = cols.length === 3 ? "tricolor" : cols.length === 2 ? "bicolor" : "solid"; }
    setMany(false); setPicked([]); set(patch);
    const parts = [];
    if (r.piece) parts.push(piece === "shoes" && sub ? (SHOE_LABELS[sub] || "").replace(/^\S+\s/, "") : itemName({ piece, sub }));
    if (cols.length) parts.push(cols.map((c) => ALL_COLORS[c]?.label).join(" + "));
    if (patch.fit && r.fit) parts.push(FIT_LABEL[patch.fit]);
    if (r.seasons) parts.push(r.seasons.length === 3 ? "Tutto l'anno" : r.seasons.map((k) => SEASONS.find((x) => x.key === k)?.label.replace(/^\S+\s/, "")).join(", "));
    const missing = [];
    if (!piece) missing.push("tipo di capo");
    if (piece === "shoes" && !sub) missing.push("tipo di scarpe");
    if (!cols.length) missing.push("colore");
    setHeard({ text, parts, missing, refused: refused.map((c) => ALL_COLORS[c]?.label) });
  };
  const actionLabel = it.id ? "Salva" : multi ? (picked.length > 1 ? `Aggiungi ${picked.length} capi` : picked.length === 1 ? "Aggiungi 1 capo" : "Aggiungi capi") : "Aggiungi";

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-900">{it.id ? "Modifica capo" : "Aggiungi capi"}</h2>
        {added > 0 && <p className="text-sm text-emerald-700 font-medium mt-1">✓ {added === 1 ? "1 capo aggiunto" : `${added} capi aggiunti`} · continua o tocca Fine</p>}
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-5">
        {!it.id && canListen() && (
          <div className="space-y-2">
            <VoiceAdd onHeard={onHeard} />
            {heard && (
              <div className="rounded-xl bg-gray-50 border border-gray-200 p-3 text-sm space-y-1">
                <p className="text-xs text-gray-500">Ho sentito:{" "}<span className="italic">«{heard.text}»</span></p>
                {heard.parts.length > 0 && <p className="font-semibold text-gray-900">Ho capito: {heard.parts.join(" · ")}</p>}
                {heard.refused?.length > 0 && <p className="text-xs text-amber-700">Colore non disponibile per questo capo: {heard.refused.join(", ")}</p>}
                {heard.missing.length > 0
                  ? <p className="text-xs text-amber-700">Manca: {heard.missing.join(", ")}. Puoi dirlo di nuovo o sceglierlo qui sotto.</p>
                  : <p className="text-xs text-emerald-700">Controlla qui sotto e tocca Aggiungi.</p>}
              </div>
            )}
          </div>
        )}
        <ChoiceGroup label="Tipo di capo" value={it.piece} options={piecesFor(gender).map((p) => pieceOption(p.key, p.key === "bottom" && gender === "uomo" ? "👖 Pantalone" : p.label))}
          onChange={(k) => { setPicked([]); set({ piece: k, sub: k === "top" ? "tshirt" : k === "bottom" ? "pants" : k === "shoes" ? null : undefined, colors: [], fit: "regolare" }); }} />
        {it.piece === "top" && (
          <ChoiceGroup label="Tipo di top" value={it.sub} onChange={(k) => set({ sub: k })}
            options={[{ key: "tshirt", label: "👕 Maglietta" }, { key: "shirt", label: "👔 Camicia" }]} />
        )}
        {it.piece === "bottom" && gender === "donna" && (
          <ChoiceGroup label="Tipo" value={it.sub} onChange={(k) => set({ sub: k })}
            options={[{ key: "pants", label: "👖 Pantalone" }, { key: "gonna", label: "👗 Gonna" }]} />
        )}
        {it.piece === "shoes" && (
          <ChoiceGroup label="Tipo di scarpe" value={it.sub} onChange={(k) => { setPicked([]); set({ sub: k, colors: [] }); }}
            options={allShoes.map((k) => shoeOption(k, SHOE_LABELS))} />
        )}
        {typeDone && <ChoiceGroup label="Stagioni in cui lo indossi" value={it.seasons || []} onChange={(v) => set({ seasons: v })} options={SEASONS} />}
        {["top", "bottom", "jacket"].includes(it.piece) && (
          <FitPicker title="Vestibilità" kind={fitKind} variant={fitKind === "jacket" ? "jacket" : fitKind === "skirt" ? "skirt" : "default"}
            value={it.fit || "regolare"} choices={FITS.map((key) => ({ key }))} onChange={(k) => set({ fit: k })} color={ALL_COLORS[(multi ? picked[0] : colors[0])]?.hex} />
        )}
        {typeDone && (
          <div id="wardrobe-colors" className="space-y-5">
            <ChoiceGroup label="Quanti colori ha?" value={it.mode || "solid"} onChange={(k) => { setPicked([]); set({ mode: k, colors: colors.slice(0, k === "tricolor" ? 3 : k === "bicolor" ? 2 : 1) }); }}
              options={[{ key: "solid", label: "Tinta unita" }, { key: "bicolor", label: "Bicolore" }, { key: "tricolor", label: "Tricolore" }]} />
            {n === 1 ? (
              <div>
                {!it.id && (
                  <div className="mb-3">
                    <Segmented label="Quanti capi" value={many ? "many" : "one"} onChange={(k) => { setMany(k === "many"); resetColors(); }}
                      options={[{ key: "one", label: "Un capo" }, { key: "many", label: "Più capi insieme" }]} />
                    {many && <p className="text-xs text-gray-500 mt-2 text-center">Tocca tutti i colori che hai: ogni colore diventa un capo, con le stesse stagioni e vestibilità.</p>}
                  </div>
                )}
                <p className="text-xs font-medium text-gray-600 mb-2">{multi ? `Colori${picked.length ? ` · ${picked.length} scelti` : ""}` : "Colore"}</p>
                <ColorFamilies list={list} isOn={(c) => (multi ? picked.includes(c) : colors[0] === c)}
                  onPick={(c) => (multi ? togglePick(c) : setColor(0, c))} />
              </div>
            ) : (
              <ColorSequence grouped key={`${it.mode}-${added}`} steps={["Colore dominante", "Secondo colore", "Terzo colore"].slice(0, n).map((title, i) => ({
                title, value: colors[i], onPick: (c) => setColor(i, c), options: list.filter((c) => !colors.slice(0, i).includes(c)),
              }))} />
            )}
          </div>
        )}
      </div>
      <BottomBar back={() => { toast.dismiss(); onClose(); }} backLabel={added > 0 ? "Fine" : "Indietro"} action={{ label: actionLabel, icon: Check, iconLeft: true, onClick: save, disabled: !ready }} />
      {it.id && (
        <button type="button" onClick={del} className="w-full min-h-[44px] rounded-2xl text-red-600 font-semibold flex items-center justify-center gap-2">
          <Trash2 className="w-4 h-4" /> Elimina capo
        </button>
      )}
    </div>
  );
}

export default function Wardrobe() {
  const w = useWardrobe();
  const [editing, setEditing] = useState(null);
  const gender = w.gender;
  const groups = piecesFor(gender).map((p) => ({ ...p, items: w.items.filter((i) => i.piece === p.key) })).filter((g) => g.items.length);
  const open = (item) => { setEditing(item); window.scrollTo({ top: 0 }); };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-40 space-y-5">
      {editing ? (
        <Editor gender={gender} initial={editing} onClose={() => { setEditing(null); window.scrollTo({ top: 0 }); }} />
      ) : (
        <>
          <div className="text-center">
            <h1 className="text-xl font-bold text-gray-900">Il tuo guardaroba</h1>
            <p className="text-sm text-gray-500 mt-1">Aggiungi i capi che hai: HueFit li userà per suggerirti outfit abbinati secondo le regole dello stile.</p>
          </div>
          {w.items.length > 0 && <CloudBanner />}
          {gender && w.items.length >= 3 && <GapFinder items={w.items} gender={gender} nameOf={itemName}
            onAdd={(it) => open({ ...it, mode: "solid", seasons: it.seasons || SEASONS.map((s) => s.key) })} />}
          {!gender && <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <ChoiceGroup label="Il guardaroba è da" value={gender} onChange={(g) => setWardrobeGender(g)}
              options={[{ key: "uomo", label: "Uomo", icon: <GenderIcon gender="uomo" /> }, { key: "donna", label: "Donna", icon: <GenderIcon gender="donna" /> }]} />
            <p className="text-xs text-gray-500 mt-2">Si sceglie una volta sola: potrai cambiarlo dalla pagina del tuo account.</p>
          </div>}
          {gender && !w.items.length && (
            <div className="text-center py-8 px-4">
              <WardrobeIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p className="font-semibold text-gray-800">Inizia dal tuo capo preferito</p>
              <p className="text-sm text-gray-500 mt-1">Bastano pochi capi per i primi suggerimenti: per un outfit servono almeno un top, un pantalone o una gonna e un paio di scarpe.</p>
            </div>
          )}
          {groups.map((g) => (
            <section key={g.key} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
              <h2 className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                <span className="text-xl leading-none normal-case inline-flex" aria-hidden="true">{pieceIcon(g.key, g.label.split(" ")[0])}</span>
                {(g.key === "bottom" && gender === "uomo" ? "Pantaloni" : g.label.replace(/^\S+\s/, ""))} · {g.items.length}
              </h2>
              <ul className="divide-y divide-gray-100">
                {g.items.map((it) => (
                  <li key={it.id} className="flex items-center gap-2">
                    <button type="button" onClick={() => open({ ...it, mode: it.colors.length === 3 ? "tricolor" : it.colors.length === 2 ? "bicolor" : "solid" })}
                      className={`flex-1 min-w-0 flex items-center gap-3 py-3 text-left ${it.unavailable ? "opacity-45" : ""}`}>
                      <MultiDot colors={it.colors} className="w-9 h-9 shadow-sm" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 truncate">{it.colors.map((c) => ALL_COLORS[c]?.label).join(" + ")}</p>
                        <p className="text-xs text-gray-500 leading-snug">
                          {[it.unavailable ? "Non disponibile" : null, subName(it, gender), it.fit && ["top", "bottom", "jacket"].includes(it.piece) ? FIT_LABEL[it.fit] : null,
                            (it.seasons || []).length === 3 ? "Tutto l'anno" : (it.seasons || []).map((s) => SEASONS.find((x) => x.key === s)?.label.replace(/^\S+\s/, "")).join(", ")].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      {!it.unavailable && <Pencil className="w-4 h-4 text-gray-400 shrink-0" aria-label="Modifica" />}
                    </button>
                    {it.unavailable && (
                      <button type="button" onClick={() => setAvailable(it.id, true)}
                        className="shrink-0 min-h-[36px] px-2.5 rounded-lg bg-gray-900 text-white text-[11px] font-semibold leading-tight max-w-[92px]">Rendi disponibile</button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <BottomBar action={gender ? { label: "Aggiungi capo", icon: Plus, iconLeft: true, onClick: () => open({ piece: null, mode: "solid", colors: [], seasons: SEASONS.map((s) => s.key), fit: "regolare" }) } : null} />
        </>
      )}
    </div>
  );
}
