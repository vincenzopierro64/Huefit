import { Ico } from "@/components/Ico";
const TIME_SLOTS = [
  {
    key: "giorno",
    label: "Giorno",
    emoji: "☀️",
    desc: "Colori chiari, vivaci e naturali. Ideale per uscite di giorno.",
  },
  {
    key: "sera",
    label: "Sera",
    emoji: "🌙",
    desc: "Toni scuri, intensi e sofisticati. Per eventi serali.",
  },
  {
    key: "misto",
    label: "Versatile",
    emoji: "🌅",
    desc: "Neutri e colori adatti sia di giorno che di sera.",
  },
];

export default function TimeSlotSelector({ value, onChange }) {
  return (
    <div className="space-y-3">
      {TIME_SLOTS.map((ts) => (
        <button
          key={ts.key}
          type="button" aria-pressed={value === ts.key} onClick={() => onChange(ts.key)}
          className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${
            value === ts.key
              ? "border-gray-900 bg-gray-900 text-white shadow-lg"
              : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
          }`}
        >
          <span className="text-3xl inline-flex"><Ico e={ts.emoji} size="1.65em" /></span>
          <div>
            <p className="font-bold text-base">{ts.label}</p>
            <p className={`text-sm ${value === ts.key ? "text-gray-300" : "text-gray-500"}`}>{ts.desc}</p>
          </div>
        </button>
      ))}
    </div>
  );
}