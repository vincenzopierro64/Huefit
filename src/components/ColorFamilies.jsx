import ColorSwatch from "./ColorSwatch";
import { group } from "@/engine/style";

// Colori divisi per famiglia, con un titoletto: si trova subito il colore anche in una lista lunga (es. guardaroba)
const FAMILIES = [
  ["bianchi", "Bianchi e chiari"], ["grigi", "Grigi e neri"], ["blu", "Blu e azzurri"], ["terra", "Beige e marroni"],
  ["verdi", "Verdi"], ["rossi", "Rossi"], ["rosa", "Rosa"], ["viola", "Viola"], ["caldi", "Gialli e arancioni"], ["altro", "Altri"],
];

export default function ColorFamilies({ list, isOn, onPick, size = "sm" }) {
  return (
    <div className="space-y-3">
      {FAMILIES.map(([key, title]) => {
        const cols = list.filter((c) => (group(c) || "altro") === key || (key === "altro" && !FAMILIES.some(([k]) => k === group(c))));
        if (!cols.length) return null;
        return (
          <div key={key}>
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">{title}</p>
            <div className="grid grid-cols-5 sm:grid-cols-7 gap-x-1 gap-y-3 justify-items-center">
              {cols.map((c) => <ColorSwatch key={c} colorKey={c} size={size} selected={isOn(c)} onClick={() => onPick(c)} />)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
