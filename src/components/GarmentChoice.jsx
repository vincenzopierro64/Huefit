import { cn } from "@/lib/utils";
import { pieceIcon } from "@/components/StyleIcons";

const GARMENTS = [
  { key: "top", emoji: "👔", label: "Maglietta / Camicia", desc: "Parte superiore" },
  { key: "pants", emoji: "👖", label: "Pantalone", desc: "Parte inferiore" },
  { key: "shoes", emoji: "👞", label: "Scarpe", desc: "Calzature" },
  { key: "jacket", emoji: "🧥", label: "Giacca / Giubbotto", desc: "Strato esterno" },
];

const SKIRT = { key: "skirt", emoji: "skirt", label: "Gonna", desc: "Parte inferiore" };

// "skirt" è un'alternativa al pantalone: internamente usa la logica colori della parte inferiore ("pants")
export default function GarmentChoice({ selected, onSelect, female = false, bottomType = "pants", onBottomTypeChange }) {
  // selected is an array of up to 2 garment keys
  const selectedList = selected || [];
  const items = female ? [GARMENTS[0], GARMENTS[1], SKIRT, GARMENTS[2], GARMENTS[3]] : GARMENTS;
  const isOn = (key) => {
    if (key === "skirt") return selectedList.includes("pants") && bottomType === "gonna";
    if (key === "pants") return selectedList.includes("pants") && (!female || bottomType !== "gonna");
    return selectedList.includes(key);
  };

  function toggle(key) {
    const real = key === "skirt" ? "pants" : key;
    if (isOn(key)) {
      onSelect(selectedList.filter((k) => k !== real));
      return;
    }
    if (female && (key === "skirt" || key === "pants")) {
      onBottomTypeChange?.(key === "skirt" ? "gonna" : "pants");
      if (selectedList.includes("pants")) return; // cambio pantalone <-> gonna
    }
    if (selectedList.length < 2) onSelect([...selectedList, real]);
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-500 text-center">
        Il primo capo che tocchi sarà il punto di partenza
        {selectedList.length > 0 && (
          <span className="ml-2 text-gray-400">({selectedList.length}/2 selezionati)</span>
        )}
        {female && (
          <span className="block text-xs text-gray-400 mt-1">Pantalone e gonna sono alternativi: puoi sceglierne uno.</span>
        )}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {items.map((g) => {
          const isSelected = isOn(g.key);
          const swapBottom = female && (g.key === "skirt" || g.key === "pants") && selectedList.includes("pants");
          const isDisabled = !isSelected && selectedList.length >= 2 && !swapBottom;
          return (
            <button
              type="button"
              key={g.key}
              onClick={() => toggle(g.key)}
              disabled={isDisabled}
              aria-pressed={isSelected}
              className={cn(
                "rounded-2xl flex flex-col items-center justify-center gap-2 p-5 transition-all duration-200 border-2",
                "hover:shadow-md",
                isSelected
                  ? "border-gray-900 bg-gray-50 shadow-md"
                  : isDisabled
                  ? "border-gray-100 bg-gray-50 opacity-40 cursor-not-allowed"
                  : "border-gray-200 bg-white hover:border-gray-300"
              )}
            >
              <span className="text-4xl inline-flex h-10 items-center">{pieceIcon(g.key === "pants" ? "bottom" : g.key, g.emoji)}</span>
              <div className="text-center">
                <p className="font-bold text-gray-900 text-sm">{g.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{g.desc}</p>
              </div>
              {isSelected && (
                <div className="w-5 h-5 rounded-full bg-gray-900 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">
                    {selectedList.indexOf(g.key === "skirt" ? "pants" : g.key) + 1}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}