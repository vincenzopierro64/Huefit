import { TILE_ON, TILE_OFF } from "@/components/ChoiceGroup";
import { Ico } from "@/components/Ico";
// Scelta della vestibilità di un capo: le opzioni non coerenti restano visibili ma disattivate, con il motivo
const LABELS = {
  default: { aderente: "Aderente", regolare: "Regolare", oversize: "Oversize" },
  skirt: { aderente: "A matita", regolare: "Dritta", oversize: "Ampia" },
  jacket: { aderente: "Slim", regolare: "Regolare", oversize: "Oversize" },
};


// Piccole sagome illustrative della vestibilità (40×40)
function topPath(hw, hem, sl, drop, len, longSleeve) {
  const c = 20, sy = 8 + drop, se = longSleeve ? 30 : 15 + drop;
  return `M${c - 4},6 Q${c},9.5 ${c + 4},6 L${c + hw},8 L${c + hw + sl},${se} L${c + hw + sl - 3.5},${se + 1.5} L${c + hw},${sy + 6} L${c + hem},${len} L${c - hem},${len} L${c - hw},${sy + 6} L${c - hw - sl + 3.5},${se + 1.5} L${c - hw - sl},${se} L${c - hw},8 Z`;
}
const SHAPES = {
  top: { aderente: topPath(6, 5.5, 5, 0, 33), regolare: topPath(8, 8, 6, 0, 33), oversize: topPath(11, 11.5, 6.5, 3, 35) },
  jacket: { aderente: topPath(6.5, 6.5, 4.5, 0, 34, true), regolare: topPath(8, 8.5, 5, 0, 34, true), oversize: topPath(11, 12, 6, 3, 36, true) },
  bottom: {
    aderente: "M14,4 L26,4 L25,36 L21.5,36 L20,15 L18.5,36 L15,36 Z",
    regolare: "M13,4 L27,4 L27.5,36 L21,36 L20,15 L19,36 L12.5,36 Z",
    oversize: "M12,4 L28,4 L32,36 L20.5,36 L20,15 L19.5,36 L8,36 Z",
  },
  skirt: {
    aderente: "M14,6 L26,6 L25,33 L15,33 Z",
    regolare: "M14,6 L26,6 L28.5,33 L11.5,33 Z",
    oversize: "M14,6 L26,6 L35,31 Q20,36 5,31 Z",
  },
};
function FitIcon({ kind, fit, color, dim }) {
  const d = SHAPES[kind]?.[fit];
  if (!d) return null;
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" className="mx-auto mb-1" style={{ opacity: dim ? 0.35 : 1 }}>
      <path d={d} fill={dim ? "none" : color || "#D6D3D1"} stroke={dim ? "#9CA3AF" : "rgba(0,0,0,0.35)"} strokeWidth="1.2"
        strokeDasharray={dim ? "2.5 2" : undefined} strokeLinejoin="round" />
      {kind === "jacket" && !dim && <path d="M16,6.5 L20,19 L24,6.5" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="1.1" />}
    </svg>
  );
}

export default function FitPicker({ title = "Vestibilità", variant = "default", value, choices, onChange, center = false, kind = "top", color = null }) {
  const labels = LABELS[variant] || LABELS.default;
  const blocked = choices.filter((c) => c.reason);
  return (
    <div className={`space-y-1.5 ${center ? "text-center" : ""}`}>
      <p className="text-xs font-medium text-gray-600">{title}</p>
      <div className={`flex gap-2 ${center ? "justify-center" : ""}`}>
        {choices.map(({ key, reason }) => {
          const on = value === key;
          return (
            <button
              key={key} type="button" disabled={!!reason} aria-pressed={on}
              title={reason || undefined}
              onClick={() => !reason && onChange(key)}
              className={`flex-1 min-w-0 py-2 px-0.5 rounded-xl text-xs font-medium tracking-tight border transition-all ${
                reason
                  ? "bg-gray-100 text-gray-300 border-dashed border-gray-200 line-through cursor-not-allowed"
                  : on ? TILE_ON : TILE_OFF
              }`}
            >
              <FitIcon kind={kind} fit={key} color={color} dim={!!reason} />
              <span className="block truncate">{reason ? <><Ico e="🔒" />{" "}</> : ""}{labels[key]}</span>
            </button>
          );
        })}
      </div>
      {blocked.map(({ key, reason }) => (
        <p key={key} className="text-[11px] text-amber-700"><Ico e="🔒" /> {labels[key]}: {reason}</p>
      ))}
    </div>
  );
}
