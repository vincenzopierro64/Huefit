import { cn } from "@/lib/utils";

const OCCASION_DATA = {
  formale: {
    title: "Formale / Cerimoniale",
    description: "Cerimonie, eventi di gala, colloqui importanti",
    icon: "🎩",
    gradient: "from-gray-900 to-gray-700",
  },
  semiformale: {
    title: "Semiformale / Business Casual",
    description: "Ufficio, pranzi di lavoro, aperitivi eleganti",
    icon: "👔",
    gradient: "from-blue-900 to-blue-700",
  },
  casual: {
    title: "Informale / Casual",
    description: "Tempo libero, uscite con amici, weekend",
    icon: "👕",
    gradient: "from-amber-800 to-amber-600",
  },
};

export default function OccasionCard({ type, selected, onClick }) {
  const data = OCCASION_DATA[type];
  
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={!!selected}
      className={cn(
        "relative w-full rounded-2xl p-6 text-left transition-all duration-300 overflow-hidden group",
        "hover:shadow-lg hover:-translate-y-1",
        selected
          ? "ring-4 ring-offset-2 ring-gray-900 shadow-xl -translate-y-1"
          : "shadow-sm hover:shadow-md opacity-90"
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-100 transition-opacity",
          data.gradient
        )}
      />
      <div className="relative z-10 flex items-start gap-4">
        <span className="text-3xl">{data.icon}</span>
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{data.title}</h3>
          <p className="text-sm text-white/70">{data.description}</p>
        </div>
      </div>
      {selected && (
        <div className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white shadow flex items-center justify-center" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-gray-900" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
        </div>
      )}
    </button>
  );
}