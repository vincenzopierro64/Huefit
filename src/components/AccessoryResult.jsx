import { sortColors } from "@/engine/style";
import { useState } from "react";
import { ALL_COLORS, getCompatibleSecondColors } from "./colorEngine";
import ColorSwatch from "./ColorSwatch";

export default function AccessoryResult({
  label, icon, colors, selectedColor, onSelect,
  optional, noneLabel,
  allowBicolor = false, selectedSecondary = null, onSelectSecondary, extra = null,
}) {
  const [showBicolor, setShowBicolor] = useState(false);

  const handlePrimarySelect = (colorKey) => {
    onSelect(colorKey);
    if (allowBicolor && onSelectSecondary) onSelectSecondary(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <h4 className="font-bold text-gray-800">{label}</h4>
          {/* BUG-11 fix: guard against selectedColor being null when showing bicolor preview */}
          {selectedSecondary && selectedColor && (
            <div className="flex items-center gap-0.5 ml-1">
              <div className="w-3 h-3 rounded-full border border-gray-200" style={{ backgroundColor: ALL_COLORS[selectedColor]?.hex }} />
              <div className="w-3 h-3 rounded-full border border-gray-200" style={{ backgroundColor: ALL_COLORS[selectedSecondary]?.hex }} />
              <span className="text-[10px] text-blue-500 font-semibold ml-1">Bicolore</span>
            </div>
          )}
        </div>
        {allowBicolor && selectedColor && (
          <button
            type="button"
            aria-pressed={showBicolor}
            onClick={() => {
              setShowBicolor(v => !v);
              if (showBicolor && onSelectSecondary) onSelectSecondary(null);
            }}
            className={`text-[11px] font-semibold px-2 py-1 rounded-full border transition-all ${
              showBicolor
                ? "bg-blue-50 border-blue-300 text-blue-600"
                : "bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-400"
            }`}
          >
            {showBicolor ? "✕ Bicolore" : "+ Bicolore"}
          </button>
        )}
      </div>
      {extra && <div className="mb-4">{extra}</div>}

      {/* Colore primario */}
      <div className="grid grid-cols-5 sm:grid-cols-7 gap-x-1 gap-y-3 justify-items-center">
        {optional && (
          <button
            type="button"
            aria-pressed={selectedColor === null}
            aria-label={noneLabel || "Nessuno"}
            onClick={() => { onSelect(null); if (onSelectSecondary) onSelectSecondary(null); setShowBicolor(false); }}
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
          <ColorSwatch
            key={colorKey}
            colorKey={colorKey}
            selected={selectedColor === colorKey}
            onClick={() => handlePrimarySelect(colorKey)}
            size="sm"
          />
        ))}
      </div>

      {/* Colore secondario (bicolore) */}
      {allowBicolor && showBicolor && selectedColor && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500 mb-3">
            Secondo colore da abbinare a{" "}
            <span className="font-semibold text-gray-700">{ALL_COLORS[selectedColor]?.label}</span>
          </p>
          <div className="grid grid-cols-5 sm:grid-cols-7 gap-x-1 gap-y-3 justify-items-center">
            {sortColors(getCompatibleSecondColors(selectedColor)).map((colorKey) => (
              <ColorSwatch
                key={colorKey}
                colorKey={colorKey}
                selected={selectedSecondary === colorKey}
                onClick={() => onSelectSecondary && onSelectSecondary(colorKey === selectedSecondary ? null : colorKey)}
                size="sm"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}