import { GenderIcon } from "@/components/StyleIcons";

export default function GenderSelector({ value, onChange }) {
  const options = [
    { key: "uomo", label: "Uomo" },
    { key: "donna", label: "Donna" },
  ];
  return (
    <div className="grid grid-cols-2 gap-4">
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button" aria-pressed={value === opt.key} onClick={() => onChange(opt.key)}
          className={`flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all ${
            value === opt.key
              ? "border-gray-900 bg-gray-900 text-white shadow-lg scale-[1.02]"
              : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
          }`}
        >
          <span className="text-5xl leading-none"><GenderIcon gender={opt.key} /></span>
          <span className="font-bold text-lg">{opt.label}</span>
        </button>
      ))}
    </div>
  );
}