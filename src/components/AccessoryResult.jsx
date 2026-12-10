import { ALL_COLORS } from "./colorEngine";
import ColorSwatch from "./ColorSwatch";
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
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">{icon}</span>
        <h4 className="font-bold text-gray-800">{label}</h4>
        {selectedColor && selectedSecondary && <MultiDot colors={[selectedColor, selectedSecondary, selectedThird]} className="w-4 h-4 ml-1" />}
      </div>
      {allowBicolor && selectedColor && (
        <div className="mb-4">
          <Segmented label={`Colori di ${label}`} value={colorMode} onChange={onColorMode}
            options={[{ key: "solid", label: "Tinta unita" }, { key: "bicolor", label: "Bicolore" }, { key: "tricolor", label: "Tricolore" }]} />
        </div>
      )}
      {extra && <div className="mb-4">{extra}</div>}

      {n > 0 && <p className="text-xs text-gray-500 mb-3">Colore dominante</p>}
      <div className="grid grid-cols-5 sm:grid-cols-7 gap-x-1 gap-y-3 justify-items-center">
        {optional && (
          <button
            type="button"
            aria-pressed={selectedColor === null}
            aria-label={noneLabel || "Nessuno"}
            onClick={() => onSelect(null)}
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
          <ColorSwatch key={colorKey} colorKey={colorKey} selected={selectedColor === colorKey} onClick={() => onSelect(colorKey)} size="sm" />
        ))}
      </div>

      {n >= 1 && selectedColor && (
        <AccentGrid title="Secondo colore" options={secondOptions} value={selectedSecondary} onChange={onSelectSecondary} />
      )}
      {n >= 2 && selectedColor && selectedSecondary && (
        <AccentGrid title="Terzo colore" options={thirdOptions} value={selectedThird} onChange={onSelectThird} />
      )}
    </div>
  );
}

function AccentGrid({ title, options, value, onChange }) {
  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <p className="text-xs text-gray-500 mb-3">{title}</p>
      {options.length === 0 ? (
        <p className="text-xs text-gray-400">Nessun colore possibile con il resto dell'outfit.</p>
      ) : (
        <div className="grid grid-cols-5 sm:grid-cols-7 gap-x-1 gap-y-3 justify-items-center">
          {options.map((c) => <ColorSwatch key={c} colorKey={c} selected={value === c} onClick={() => onChange?.(c)} size="sm" />)}
        </div>
      )}
    </div>
  );
}
