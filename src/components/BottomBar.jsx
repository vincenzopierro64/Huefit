import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

/**
 * Barra in basso, uguale in tutta l'app: Indietro a sinistra, azione principale a destra.
 * Sta fissa sopra la barra di navigazione, a portata di pollice.
 * back: funzione (default: pagina precedente, o Home se non c'è) · action: { label, icon, onClick, disabled }
 */
export default function BottomBar({ back, action = null, hideBack = false, backLabel = "Indietro" }) {
  const navigate = useNavigate();
  const goBack = back || (() => (window.history.length > 1 && window.history.state?.idx > 0 ? navigate(-1) : navigate("/Home")));
  const Icon = action?.icon;
  return (
    <div className="fixed bottom-16 sm:bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-sm border-t border-gray-100" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        {!hideBack ? (
          <button type="button" onClick={goBack}
            className="flex items-center gap-1.5 min-h-[44px] px-3 -ml-3 rounded-full text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-4 h-4" /> {backLabel}
          </button>
        ) : <span />}
        {action && (
          <button type="button" onClick={action.onClick} disabled={action.disabled}
            className="flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-gray-900 text-white text-sm font-semibold shadow-md transition-all hover:bg-gray-700 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed">
            {action.iconLeft && Icon && <Icon className="w-4 h-4" />}{action.label}{!action.iconLeft && Icon && <Icon className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );
}
