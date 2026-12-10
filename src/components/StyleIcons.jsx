// Icone disegnate per HueFit, dove le emoji non bastano:
// simboli di genere (♂ ♀) e scarpe eleganti (mocassino, stivaletto, sandalo).
// Stessa dimensione delle emoji: 1em, quindi seguono la grandezza del testo intorno.

export const GENDER_COLOR = { uomo: "#38A3F5", donna: "#EC4899" };

export function GenderIcon({ gender, className = "", color }) {
  const c = color || GENDER_COLOR[gender];
  return (
    <svg viewBox="0 0 32 32" width="1em" height="1em" className={className} aria-hidden="true" fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      {gender === "uomo" ? (
        <>
          <circle cx="13" cy="19" r="8" />
          <path d="M19 13 L27.5 4.5 M20.5 4.5 H27.5 V11.5" />
        </>
      ) : (
        <>
          <circle cx="16" cy="12" r="8" />
          <path d="M16 20 V29.5 M11.5 25 H20.5" />
        </>
      )}
    </svg>
  );
}

// Scarpe viste di lato, punta a destra, in stile emoji (ombre e riflessi morbidi).
// Il disegno occupa tutta l'altezza dell'icona, come le emoji delle altre scarpe.
const SHOE_BOX = { viewBox: "0 4 32 26", width: "1.25em", height: "1em", "aria-hidden": true };

function Mocassino() {
  return (
    <svg {...SHOE_BOX}>
      <defs>
        <linearGradient id="hf-moc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B06A35" /><stop offset="1" stopColor="#7A421C" /></linearGradient>
      </defs>
      <path d="M1.5 24 C1.5 18.5 3.2 14.6 7.4 14.2 C10.6 14.6 13.4 14.9 16 14.2 C19.8 15.4 23.2 17.6 27 18.6 C30 19.4 31 21.2 31 23 V24 Z" fill="url(#hf-moc)" />
      <path d="M3.8 15.4 C7.6 17.2 12.2 17.2 16 14.2" fill="#3E2210" />
      <path d="M16.6 17.6 C19.6 18.2 22.4 19.4 24.8 20.4" stroke="#E0A76E" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <ellipse cx="20.4" cy="19" rx="1.5" ry="0.8" fill="#3E2210" transform="rotate(20 20.4 19)" />
      <path d="M22 17.6 C25 18.6 28 19.4 29.6 20.8" stroke="#D9965A" strokeWidth="1" strokeLinecap="round" fill="none" opacity=".8" />
      <path d="M1 23.6 H31.4 V25.6 C31.4 26.6 30.6 27.2 29.6 27.2 H8.6 V28.6 H2.8 C1.8 28.6 1 27.8 1 26.8 Z" fill="#2E1B0D" />
    </svg>
  );
}

function Stivaletto() {
  return (
    <svg {...SHOE_BOX}>
      <defs>
        <linearGradient id="hf-sti" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5C3317" /><stop offset=".55" stopColor="#8A4E24" /><stop offset="1" stopColor="#6E3B1A" /></linearGradient>
      </defs>
      <path d="M6.2 4.4 H15.4 C16 4.4 16.4 4.8 16.4 5.4 C16.2 8.6 16.4 11.8 17 14.4 C20.8 15.4 24.6 16.8 27.6 18.4 C30.2 19.8 31 21.4 31 23 V24 H4.8 C4.6 21 5.4 18.6 5.6 15.6 C5.8 12 5.4 8.4 5.2 5.4 C5.2 4.8 5.6 4.4 6.2 4.4 Z" fill="url(#hf-sti)" />
      <path d="M8.6 5.6 H13.6 C13.6 9 13.3 12 12.8 15.2 H9.4 C8.9 12 8.6 9 8.6 5.6 Z" fill="#3B3B42" />
      <path d="M9.1 8 H13.1 M9.2 10.4 H13 M9.4 12.8 H12.9" stroke="#55555E" strokeWidth=".7" />
      <path d="M16.8 14.8 C20.6 15.8 24.4 17.1 27.4 18.6" stroke="#B87745" strokeWidth="1" fill="none" strokeLinecap="round" opacity=".7" />
      <rect x="5.6" y="2.6" width="2.6" height="4.6" rx="1" fill="#4A2711" />
      <path d="M4.4 23.6 H31.4 V25.4 C31.4 26.4 30.6 27 29.6 27 H11.6 V29 H5.8 C5 29 4.4 28.4 4.4 27.6 Z" fill="#241409" />
    </svg>
  );
}

function Sandalo() {
  return (
    <svg {...SHOE_BOX}>
      <defs>
        <linearGradient id="hf-san" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9A5A2B" /><stop offset="1" stopColor="#6B3A17" /></linearGradient>
      </defs>
      <path d="M1.2 23.2 C1.2 21.9 2.2 21 3.6 21 H28.6 C30.2 21 31.2 22 31.2 23.2 V24.4 H1.2 Z" fill="#E4BE8A" />
      <path d="M1.2 24.2 H31.2 V25.6 C31.2 26.6 30.4 27.4 29.4 27.4 H3 C2 27.4 1.2 26.6 1.2 25.6 Z" fill="#8F5E30" />
      <path d="M17.6 21.4 C18.4 15.2 26.6 14.8 28.2 21.4" fill="none" stroke="url(#hf-san)" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M21 16.6 C23 16.2 25 16.8 26.4 18.2" fill="none" stroke="#C98A52" strokeWidth=".9" strokeLinecap="round" />
      <path d="M3.4 21.4 C3 16 5.4 12.4 9.6 11.6 C12.6 11.2 15.2 12.4 16 14.6 L13.6 21.4" fill="none" stroke="url(#hf-san)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="8.2" y="10.2" width="3" height="3" rx=".7" fill="#F2C94C" stroke="#9C7414" strokeWidth=".7" />
    </svg>
  );
}

const SHOE_SVG = { mocassini: Mocassino, stivaletti: Stivaletto, sandali: Sandalo };

/** Opzione per i selettori: { key, label, icon } */
export function shoeOption(k, labels) {
  const m = /^(\S+)\s+(.+)$/.exec(labels[k] || k);
  return { key: k, label: m ? m[2] : labels[k], icon: shoeIcon(k, m ? m[1] : null) };
}

/** Icona di un tipo di scarpa: disegno dove c'è, altrimenti l'emoji dell'etichetta */
export function shoeIcon(type, emoji) {
  const Svg = SHOE_SVG[type];
  return Svg ? <Svg /> : emoji;
}
