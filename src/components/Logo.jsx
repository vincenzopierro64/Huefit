// Marchio HueFit: bottone sartoriale a quattro tinte + scritta "Huefit" (Hue sfumato, fit pieno)
const R = "#E4572E", Y = "#F2C14E", T = "#2EC4B6", B = "#3A86FF";
const SERIF = "'Nunito', 'Inter', sans-serif"; // carattere del marchio: Nunito nero, arrotondato

export function ButtonMark({ size = 40, holes = "#111827", ring = "#ffffff" }) {
  return (
    <svg width={size} height={size} viewBox="-180 -180 360 360" aria-hidden="true" style={{ display: "block", flexShrink: 0 }}>
      <path d="M0 0 L0 -170 A170 170 0 0 1 170 0 Z" fill={R} />
      <path d="M0 0 L170 0 A170 170 0 0 1 0 170 Z" fill={Y} />
      <path d="M0 0 L0 170 A170 170 0 0 1 -170 0 Z" fill={B} />
      <path d="M0 0 L-170 0 A170 170 0 0 1 0 -170 Z" fill={T} />
      <circle r="170" fill="none" stroke={ring} strokeOpacity=".95" strokeWidth="12" />
      <circle r="130" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="6" strokeDasharray="16 13" />
      <g fill={holes}><circle cx="-38" cy="-38" r="21" /><circle cx="38" cy="-38" r="21" /><circle cx="-38" cy="38" r="21" /><circle cx="38" cy="38" r="21" /></g>
      <path d="M-38 -38 L38 38 M38 -38 L-38 38" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ size = 28, dark = false }) {
  return (
    <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: 1, whiteSpace: "nowrap", letterSpacing: "-0.02em" }} aria-label="HueFit">
      <span style={{ fontFamily: SERIF, fontWeight: 900, background: `linear-gradient(90deg,${R},${Y},${T},${B})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>Hue</span>
      <span className={dark ? "" : "text-gray-900"} style={{ fontFamily: SERIF, fontWeight: 900, ...(dark ? { color: "#ffffff" } : {}) }}>fit</span>
    </span>
  );
}

/** Logo orizzontale (barra in alto) o impilato (schermata iniziale) */
export default function Logo({ size = 26, stacked = false, dark = false }) {
  if (stacked) return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: size * 0.25 }}>
      <ButtonMark size={size * 1.9} holes={dark ? "#1f2937" : "#111827"} ring={dark ? "#ffffff" : "#ffffff"} />
      <Wordmark size={size} dark={dark} />
    </span>
  );
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.3 }}>
      <ButtonMark size={size * 1.05} />
      <Wordmark size={size} dark={dark} />
    </span>
  );
}
