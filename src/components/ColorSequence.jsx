import ColorFamilies from "./ColorFamilies";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { ALL_COLORS } from "./colorEngine";
import ColorSwatch from "./ColorSwatch";

/**
 * Scelta in sequenza di più colori (dominante → secondo → terzo), uguale in tutta l'app.
 * Un colore scelto si richiude in una riga con "Cambia"; resta aperta solo la griglia del colore da scegliere.
 * steps: [{ title, options: [chiavi], value, onPick(c) }]
 */
export default function ColorSequence({ steps, size = "sm", grouped = true, empty = "Nessun colore possibile con le scelte precedenti." }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="space-y-3">
      {steps.map((st, i) => {
        if (i > 0 && !steps[i - 1].value) return null;
        if (st.value && open !== i) return (
          <button key={i} type="button" onClick={() => setOpen(i)}
            className="w-full flex items-center gap-3 p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-left">
            <span className="w-10 h-10 rounded-full border border-gray-200 shadow-sm shrink-0" style={{ backgroundColor: ALL_COLORS[st.value]?.hex }} />
            <span className="flex-1 min-w-0">
              <span className="block text-xs text-gray-500">{st.title}</span>
              <span className="font-semibold text-gray-800">{ALL_COLORS[st.value]?.label}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 pr-1"><Pencil className="w-3.5 h-3.5" /> Cambia</span>
          </button>
        );
        return (
          <div key={i} data-needs-pick={st.value ? undefined : ""}>
            <p className="text-xs font-medium text-gray-600 mb-2">{st.title}</p>
            {st.options.length === 0 ? <p className="text-sm text-gray-400 py-2">{empty}</p> : grouped ? (
              <ColorFamilies list={st.options} size={size} isOn={(c) => st.value === c} onPick={(c) => { st.onPick(c); setOpen(null); }} />
            ) : (
              <div className="grid grid-cols-5 sm:grid-cols-7 gap-x-1 gap-y-3 justify-items-center">
                {st.options.map((c) => (
                  <ColorSwatch key={c} colorKey={c} size={size} selected={st.value === c} onClick={() => { st.onPick(c); setOpen(null); }} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
