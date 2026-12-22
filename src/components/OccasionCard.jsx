import { cn } from "@/lib/utils";
import { Ico } from "@/components/Ico";

const OCCASION_DATA = {
  formale: {
    title: "Formale",
    description: "Cerimonie, eventi di gala, colloqui importanti",
    icon: "🎩",
    gradient: "from-ink-900 to-ink-700",
  },
  semiformale: {
    title: "Business",
    description: "Ufficio, pranzi di lavoro, aperitivi eleganti",
    icon: "💼",
    gradient: "from-fixblue-900 to-fixblue-700",
  },
  casual: {
    title: "Casual",
    description: "Tempo libero, uscite con amici, weekend",
    icon: "👕",
    gradient: "from-fixamber-800 to-fixamber-600",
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
        <span className="text-3xl inline-flex"><Ico e={data.icon} onDark size="1.65em" /></span>
        <div>
          <h3 className="text-lg font-bold text-snow mb-1">{data.title}</h3>
          <p className="text-sm text-snow/70">{data.description}</p>
        </div>
      </div>
      {selected && (
        <div className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-snow shadow flex items-center justify-center" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-ink-900" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
        </div>
      )}
    </button>
  );
}