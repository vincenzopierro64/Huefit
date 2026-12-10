import { useMemo, useState } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { ALL_COLORS, cleanGarmentColors } from "@/components/colorEngine";
import ColorSwatch from "@/components/ColorSwatch";
import ChoiceGroup, { Segmented } from "@/components/ChoiceGroup";
import FitPicker from "@/components/FitPicker";
import { MultiDot } from "@/components/AccessoryResult";
import { candidates } from "@/engine/outfit";
import { SHOE_LABELS, shoeTypes, sortColors, FITS } from "@/engine/style";
import { useWardrobe, saveItem, removeItem, setWardrobeGender, piecesFor, PIECES, SEASONS } from "@/lib/wardrobe";

const FIT_LABEL = { aderente: "Aderente", regolare: "Regolare", oversize: "Oversize" };
const NON_GARMENT = ["oro", "argento", "oro_rosa", "perle", "nudo", "nero_velato", "fumo"];

/** Nome leggibile di un capo del guardaroba */
export function itemName(it) {
  if (it.piece === "top") return it.sub === "tshirt" ? "T-shirt" : "Camicia";
  if (it.piece === "bottom") return it.sub === "gonna" ? "Gonna" : "Pantalone";
  if (it.piece === "shoes") return (SHOE_LABELS[it.sub] || "Scarpe").replace(/^\S+\s/, "");
  return PIECES.find((p) => p.key === it.piece)?.short || it.piece;
}
const pieceIcon = (it) => (it.piece === "shoes" && SHOE_LABELS[it.sub] ? SHOE_LABELS[it.sub].split(" ")[0] : (PIECES.find((p) => p.key === it.piece)?.label || "").split(" ")[0]);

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

function Editor({ gender, initial, onClose }) {
  const [it, setIt] = useState(initial);
  const [openIdx, setOpenIdx] = useState(null);
  const set = (patch) => setIt((x) => ({ ...x, ...patch }));
  const n = it.mode === "tricolor" ? 3 : it.mode === "bicolor" ? 2 : 1;
  const colors = it.colors || [];
  const setColor = (i, c) => { const next = colors.slice(0, i); next[i] = c; set({ colors: next }); };
  const allShoes = useMemo(() => [...new Set(["formale", "semiformale", "casual"].flatMap((o) => shoeTypes(gender, o)))], [gender]);
  const list = it.piece ? colorsFor(it.piece, gender, it.sub) : [];
  const fitKind = it.piece === "jacket" ? "jacket" : it.piece === "bottom" ? (it.sub === "gonna" ? "skirt" : "bottom") : "top";
  const ready = it.piece && colors.filter(Boolean).length >= n && (it.piece !== "shoes" || it.sub);

  const save = () => { saveItem({ ...it, colors: colors.slice(0, n) }); toast.success(it.id ? "Capo aggiornato" : "Capo aggiunto al guardaroba"); onClose(); };
  const del = () => { removeItem(it.id); toast("Capo eliminato"); onClose(); };

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-gray-900 text-center">{it.id ? "Modifica capo" : "Aggiungi un capo"}</h2>
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-5">
        <ChoiceGroup label="Tipo di capo" value={it.piece} options={piecesFor(gender).map((p) => ({ key: p.key, label: p.key === "bottom" && gender === "uomo" ? "👖 Pantalone" : p.label }))}
          onChange={(k) => set({ piece: k, sub: k === "top" ? "shirt" : k === "bottom" ? "pants" : k === "shoes" ? null : undefined, colors: [], fit: "regolare" })} />
        {it.piece === "top" && (
          <ChoiceGroup label="Tipo di top" value={it.sub} onChange={(k) => set({ sub: k })}
            options={[{ key: "shirt", label: "👔 Camicia" }, { key: "tshirt", label: "👕 T-shirt" }]} />
        )}
        {it.piece === "bottom" && gender === "donna" && (
          <ChoiceGroup label="Tipo" value={it.sub} onChange={(k) => set({ sub: k })}
            options={[{ key: "pants", label: "👖 Pantalone" }, { key: "gonna", label: "👗 Gonna" }]} />
        )}
        {it.piece === "shoes" && (
          <ChoiceGroup label="Tipo di scarpe" value={it.sub} onChange={(k) => set({ sub: k, colors: [] })}
            options={allShoes.map((k) => ({ key: k, label: SHOE_LABELS[k] }))} />
        )}
        {["top", "bottom", "jacket"].includes(it.piece) && (
          <FitPicker title="Vestibilità" kind={fitKind} variant={fitKind === "jacket" ? "jacket" : fitKind === "skirt" ? "skirt" : "default"}
            value={it.fit || "regolare"} choices={FITS.map((key) => ({ key }))} onChange={(k) => set({ fit: k })} color={ALL_COLORS[colors[0]]?.hex} />
        )}
        {it.piece && (it.piece !== "shoes" || it.sub) && (
          <>
            <ChoiceGroup label="Quanti colori ha?" value={it.mode || "solid"} onChange={(k) => set({ mode: k, colors: colors.slice(0, k === "tricolor" ? 3 : k === "bicolor" ? 2 : 1) })}
              options={[{ key: "solid", label: "Tinta unita" }, { key: "bicolor", label: "Bicolore" }, { key: "tricolor", label: "Tricolore" }]} />
            {[0, 1, 2].slice(0, n).map((i) => {
              if (i > 0 && !colors[i - 1]) return null;
              const title = n === 1 ? "Colore" : i === 0 ? "Colore dominante" : i === 1 ? "Secondo colore" : "Terzo colore";
              // un colore già scelto si richiude in una riga: la griglia resta aperta solo per quello da scegliere
              if (colors[i] && openIdx !== i) return (
                <button key={i} type="button" onClick={() => setOpenIdx(i)} className="w-full flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-gray-50 text-left">
                  <MultiDot colors={[colors[i]]} className="w-8 h-8" />
                  <span className="flex-1 min-w-0"><span className="block text-xs text-gray-500">{title}</span><span className="font-semibold text-gray-800">{ALL_COLORS[colors[i]]?.label}</span></span>
                  <span className="text-xs font-semibold text-gray-500 underline">Cambia</span>
                </button>
              );
              return (
                <div key={i}>
                  <p className="text-xs font-medium text-gray-600 mb-2">{title}</p>
                  <div className="grid grid-cols-5 sm:grid-cols-7 gap-x-1 gap-y-3 justify-items-center">
                    {list.filter((c) => !colors.slice(0, i).includes(c)).map((c) => (
                      <ColorSwatch key={c} colorKey={c} size="sm" selected={colors[i] === c} onClick={() => { setColor(i, c); setOpenIdx(null); }} />
                    ))}
                  </div>
                </div>
              );
            })}
            <ChoiceGroup label="Stagioni in cui lo indossi" value={it.seasons || []} onChange={(v) => set({ seasons: v })} options={SEASONS} />
          </>
        )}
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={onClose} className="flex-1 min-h-[48px] rounded-2xl border border-gray-200 bg-white text-gray-700 font-semibold">Annulla</button>
        <button type="button" onClick={save} disabled={!ready}
          className="flex-[2] min-h-[48px] rounded-2xl bg-gray-900 text-white font-semibold disabled:bg-gray-300">{it.id ? "Salva modifiche" : "Aggiungi al guardaroba"}</button>
      </div>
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
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      {editing ? (
        <Editor gender={gender} initial={editing} onClose={() => { setEditing(null); window.scrollTo({ top: 0 }); }} />
      ) : (
        <>
          <div className="text-center">
            <h1 className="text-xl font-bold text-gray-900">Il tuo guardaroba</h1>
            <p className="text-sm text-gray-500 mt-1">Aggiungi i capi che hai: HueFit li userà per suggerirti outfit abbinati secondo le regole dello stile.</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <ChoiceGroup label="Il guardaroba è da" value={gender} onChange={(g) => setWardrobeGender(g)}
              options={[{ key: "uomo", label: "👔 Uomo" }, { key: "donna", label: "👗 Donna" }]} />
          </div>
          {gender && (
            <button type="button" onClick={() => open({ piece: null, mode: "solid", colors: [], seasons: SEASONS.map((s) => s.key), fit: "regolare" })}
              className="w-full min-h-[52px] rounded-2xl bg-gray-900 text-white font-semibold flex items-center justify-center gap-2 shadow-md">
              <Plus className="w-5 h-5" /> Aggiungi un capo
            </button>
          )}
          {gender && !w.items.length && (
            <div className="text-center py-8 px-4">
              <p className="text-4xl mb-2">🧺</p>
              <p className="font-semibold text-gray-800">Inizia dal tuo capo preferito</p>
              <p className="text-sm text-gray-500 mt-1">Bastano pochi capi per i primi suggerimenti: per un outfit servono almeno un top, un pantalone o una gonna e un paio di scarpe.</p>
            </div>
          )}
          {groups.map((g) => (
            <section key={g.key} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{(g.key === "bottom" && gender === "uomo" ? "Pantaloni" : g.label.replace(/^\S+\s/, ""))} · {g.items.length}</h2>
              <ul className="divide-y divide-gray-100">
                {g.items.map((it) => (
                  <li key={it.id}>
                    <button type="button" onClick={() => open({ ...it, mode: it.colors.length === 3 ? "tricolor" : it.colors.length === 2 ? "bicolor" : "solid" })}
                      className="w-full flex items-center gap-3 py-3 text-left">
                      <MultiDot colors={it.colors} className="w-9 h-9 shadow-sm" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 truncate"><span aria-hidden="true">{pieceIcon(it)} </span>{itemName(it)} · {it.colors.map((c) => ALL_COLORS[c]?.label).join(" + ")}</p>
                        <p className="text-xs text-gray-500 truncate">
                          {[it.fit && ["top", "bottom", "jacket"].includes(it.piece) ? FIT_LABEL[it.fit] : null,
                            (it.seasons || []).length === 3 ? "Tutto l'anno" : (it.seasons || []).map((s) => SEASONS.find((x) => x.key === s)?.label.replace(/^\S+\s/, "")).join(", ")].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <Pencil className="w-4 h-4 text-gray-400 shrink-0" aria-label="Modifica" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
