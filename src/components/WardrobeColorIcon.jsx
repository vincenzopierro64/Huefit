// Armadio a colori (legno, ante e maniglie dorate) per i riquadri: stesso peso visivo di un'emoji
export default function WardrobeColorIcon({ className = "w-9 h-9" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="6" y="3" width="28" height="31" rx="3" fill="#B7793F" />
      <rect x="8.5" y="5.5" width="10.5" height="26" rx="1.5" fill="#D9A066" />
      <rect x="21" y="5.5" width="10.5" height="26" rx="1.5" fill="#D9A066" />
      <rect x="16.3" y="15" width="1.8" height="6" rx="0.9" fill="#F5C542" stroke="#9A6A1E" strokeWidth="0.5" />
      <rect x="21.9" y="15" width="1.8" height="6" rx="0.9" fill="#F5C542" stroke="#9A6A1E" strokeWidth="0.5" />
      <rect x="8" y="34" width="3.5" height="3.5" rx="1" fill="#8A5528" />
      <rect x="28.5" y="34" width="3.5" height="3.5" rx="1" fill="#8A5528" />
    </svg>
  );
}
