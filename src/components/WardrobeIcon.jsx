// Icona "armadio" nello stesso stile delle icone lucide (tratto 2, angoli arrotondati).
// Con la classe fill-current (voce attiva della barra) il mobile è pieno e i dettagli restano visibili in bianco.
export default function WardrobeIcon({ className = "", ...props }) {
  const filled = className.includes("fill-current");
  const detail = filled ? "#ffffff" : "currentColor";
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={className.replace("fill-current", "")} aria-hidden="true" {...props}>
      <rect x="4" y="2.5" width="16" height="17" rx="2" fill={filled ? "currentColor" : "none"} />
      <path d="M12 2.5v17" stroke={detail} />
      <path d="M9.5 9.5v2M14.5 9.5v2" stroke={detail} />
      <path d="M6 19.5v2M18 19.5v2" />
    </svg>
  );
}
