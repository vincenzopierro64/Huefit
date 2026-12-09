// Scelta: tinta unita o bicolore per un capo
export default function ColorTypeSelector({ value, onChange }) {
  return (
    <div className="flex gap-3 justify-center mb-2">
      <button
        type="button" aria-pressed={value === "solid"} onClick={() => onChange("solid")}
        className={`flex flex-col items-center gap-2 px-5 py-3 rounded-2xl border-2 transition-all font-semibold text-sm ${
          value === "solid"
            ? "border-gray-900 bg-gray-900 text-white shadow-md"
            : "border-gray-200 bg-white text-gray-600 hover:border-gray-400"
        }`}
      >
        <div className="w-10 h-10 rounded-full bg-current opacity-80 border border-white/20" style={{ background: "#4a7fc1" }} />
        Tinta unita
      </button>
      <button
        type="button" aria-pressed={value === "bicolor"} onClick={() => onChange("bicolor")}
        className={`flex flex-col items-center gap-2 px-5 py-3 rounded-2xl border-2 transition-all font-semibold text-sm ${
          value === "bicolor"
            ? "border-gray-900 bg-gray-900 text-white shadow-md"
            : "border-gray-200 bg-white text-gray-600 hover:border-gray-400"
        }`}
      >
        <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 flex">
          <div className="w-1/2 h-full" style={{ background: "#4a7fc1" }} />
          <div className="w-1/2 h-full" style={{ background: "#f0c090" }} />
        </div>
        Bicolore
      </button>
    </div>
  );
}