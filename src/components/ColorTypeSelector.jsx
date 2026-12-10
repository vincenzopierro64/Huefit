// Scelta: tinta unita, bicolore o tricolore per un capo (riquadri grandi delle domande principali)
const TYPES = [
  { key: "solid", label: "Tinta unita", stripes: ["#4a7fc1"] },
  { key: "bicolor", label: "Bicolore", stripes: ["#4a7fc1", "#f0c090"] },
  { key: "tricolor", label: "Tricolore", stripes: ["#4a7fc1", "#f0c090", "#ffffff"] },
];

export default function ColorTypeSelector({ value, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-2 mb-2">
      {TYPES.map((t) => (
        <button key={t.key} type="button" aria-pressed={value === t.key} onClick={() => onChange(t.key)}
          className={`flex flex-col items-center gap-2 px-2 py-3 rounded-2xl border-2 transition-all font-semibold text-sm ${
            value === t.key ? "border-gray-900 bg-gray-900 text-white shadow-md" : "border-gray-200 bg-white text-gray-600 hover:border-gray-400"}`}>
          <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 flex">
            {t.stripes.map((c, i) => <div key={i} className="h-full flex-1" style={{ background: c }} />)}
          </div>
          {t.label}
        </button>
      ))}
    </div>
  );
}

// Quanti colori ha un capo secondo il tipo scelto
export const extraColors = (type) => (type === "tricolor" ? 2 : type === "bicolor" ? 1 : 0);
