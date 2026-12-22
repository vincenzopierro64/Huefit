import { Ico } from "@/components/Ico";
export default function WomanGarmentType({ value, onChange }) {
  const options = [
    {
      key: "two_piece",
      label: "Due Pezzi",
      emoji: "👕",
      desc: "Maglietta/camicia + pantalone",
    },
    {
      key: "dress",
      label: "Vestito",
      emoji: "👗",
      desc: "Unico capo intero (abito/vestito)",
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-4">
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button" aria-pressed={value === opt.key} onClick={() => onChange(opt.key)}
          className={`flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all ${
            value === opt.key
              ? "border-gray-900 bg-gray-900 text-white shadow-lg scale-[1.02]"
              : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
          }`}
        >
          <span className="text-4xl inline-flex"><Ico e={opt.emoji} size="1.65em" /></span>
          <p className="font-bold">{opt.label}</p>
          <p className={`text-xs text-center leading-tight ${value === opt.key ? "text-gray-300" : "text-gray-400"}`}>
            {opt.desc}
          </p>
        </button>
      ))}
    </div>
  );
}