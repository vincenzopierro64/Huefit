import { useState } from "react";
import { Pencil } from "lucide-react";
import { ALL_COLORS } from "./colorEngine";
import ColorSwatch from "./ColorSwatch";
import ColorSequence from "./ColorSequence";
import { Segmented } from "./ChoiceGroup";
import { extraColors } from "./ColorTypeSelector";

// Pallino diviso secondo la regola 60-30-10 (il dominante occupa più spazio)
export function MultiDot({ colors, className = "w-3 h-3" }) {
  const list = colors.filter(Boolean);
  const w = list.length === 3 ? [60, 30, 10] : list.length === 2 ? [65, 35] : [100];
  return (
    <div className={`${className} rounded-full border border-gray-200 overflow-hidden flex shrink-0`}>
      {list.map((c, i) => <div key={i} className="h-full" style={{ width: `${w[i]}%`, backgroundColor: ALL_COLORS[c]?.hex }} />)}
    </div>
  );
}

export default function AccessoryResult({
  label, icon, colors, selectedColor, onSelect,
  optional, noneLabel, extra = null,
  allowBicolor = false, colorMode = "solid", onColorMode,
  selectedSecondary = null, onSelectSecondary, secondOptions = [],
  selectedThird = null, onSelectThird, thirdOptions = [],
}) {
  const n = allowBicolor ? extraColors(colorMode) : 0;
  // Colore già scelto: mostro solo quello, con "Cambia". I colori proposti riappaiono solo se si vuole cambiare.
  const [editing, setEditing] = useState(false);
  const chosen = [selectedColor, n >= 1 ? selectedSecondary : null, n >= 2 ? selectedThird : null].filter(Boolean);
  const complete = selectedColor === null ? optional : chosen.length === 1 + n;
  const collapsed = complete && !editing;
  const pick = (fn, last) => (c) => { fn?.(c); if (last) setEditing(false); };
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">{icon}</span>
        <h4 className="font-bold text-gray-800">{label}</h4>
        {selectedColor && selectedSecondary && <MultiDot colors={[selectedColor, selectedSecondary, selectedThird]} className="w-4 h-4 ml-1" />}
      </div>
      {/* le opzioni del capo (es. vestibilità della giacca) servono solo se il capo c'è */}
      {extra && !(optional && selectedColor === null) && <div className="mb-4">{extra}</div>}
      {collapsed ? (
        <button type="button" onClick={() => setEditing(true)}
          className="w-full flex items-center gap-3 p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-left">
          {selectedColor ? <MultiDot colors={chosen} className="w-9 h-9 shadow-sm" />
            : <span className="w-9 h-9 rounded-full border-2 border-dashed border-gray-400 bg-gray-50 flex items-center justify-center text-xs font-bold text-gray-500 shrink-0">—</span>}
          <span className="flex-1 min-w-0 font-semibold text-gray-800">
            {selectedColor ? chosen.map((c) => ALL_COLORS[c]?.label).join(" + ") : (noneLabel || "Nessuno")}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 pr-1"><Pencil className="w-3.5 h-3.5" /> Cambia</span>
        </button>
      ) : <>
      {allowBicolor && selectedColor && (
        <div className="mb-4">
          <Segmented label={`Colori di ${label}`} value={colorMode} onChange={onColorMode}
            options={[{ key: "solid", label: "Tinta unita" }, { key: "bicolor", label: "Bicolore" }, { key: "tricolor", label: "Tricolore" }]} />
        </div>
      )}
      {n > 0 ? (
        <ColorSequence key={colorMode} steps={[
          { title: "Colore dominante", options: colors, value: selectedColor, onPick: onSelect },
          { title: "Secondo colore", options: secondOptions, value: selectedSecondary, onPick: pick(onSelectSecondary, n === 1) },
          ...(n >= 2 ? [{ title: "Terzo colore", options: thirdOptions, value: selectedThird, onPick: pick(onSelectThird, true) }] : []),
        ]} empty="Nessun colore possibile con il resto dell'outfit." />
      ) : (
      <div className="grid grid-cols-5 sm:grid-cols-7 gap-x-1 gap-y-3 justify-items-center">
        {optional && (
          <button
            type="button"
            aria-pressed={selectedColor === null}
            aria-label={noneLabel || "Nessuno"}
            onClick={pick(() => onSelect(null), true)}
            className={`flex flex-col items-center gap-1 group ${selectedColor === null ? "opacity-100" : "opacity-50 hover:opacity-80"}`}
          >
            <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all
              ${selectedColor === null ? "border-gray-900 bg-gray-100 ring-2 ring-gray-900 ring-offset-2" : "border-dashed border-gray-400 bg-gray-50"}`}>
              —
            </div>
            <span className="text-[10px] text-gray-500 text-center w-12 leading-tight">
              {noneLabel || "Nessuno"}
            </span>
          </button>
        )}
        {colors.map((colorKey) => (
          <ColorSwatch key={colorKey} colorKey={colorKey} selected={selectedColor === colorKey} onClick={pick(() => onSelect(colorKey), true)} size="sm" />
        ))}
      </div>
      )}
      </>}
    </div>
  );
}

