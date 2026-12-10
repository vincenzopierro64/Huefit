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

// Scarpe in stile emoji (vista di tre quarti, interno visibile, ombre e riflessi),
// disegnate sulla stessa griglia 128×128 delle emoji, così hanno la stessa grandezza di 👞 e 👟.
const SHOE_BOX = { viewBox: "4 4 120 120", width: "1.2em", height: "1.2em", "aria-hidden": true };

function Mocassino() {
  return (
    <svg {...SHOE_BOX}>
      <defs>
        <linearGradient id="hf-moc-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B27341" /><stop offset="1" stopColor="#8E5A30" /></linearGradient>
      </defs>
      {/* suola e tacco basso */}
      <path d="M8 88 H121 C121 96 116 101 106 101 H40 V104 C40 106.5 38.5 108 36 108 H15 C11 108 9 105.5 9 102 Z" fill="#5A3420" />
      {/* tomaia */}
      <path d="M9.5 64 C9.5 53 13.5 47 21 46.5 C31 46 41 49.5 51 50 C63 50.5 73 55 87 62.5 C101 70 117 72.5 119.5 84 C121 91.5 115 94 104 94 H22 C13 94 9.5 89 9.5 80 Z" fill="url(#hf-moc-b)" />
      {/* interno della scarpa */}
      <path d="M15 53 C17 47.5 29 47 49 51.5 C42 57.5 26 58.5 15 53 Z" fill="#2B3A42" />
      <path d="M15 53 C17 47.5 29 47 49 51.5" fill="none" stroke="#C98A52" strokeWidth="2.4" strokeLinecap="round" />
      {/* cucitura a mocassino sul collo del piede */}
      {/* fascetta con l'intaglio */}
      <path d="M50 60.5 C62 58 74 62 84 69.5 L80.5 75.5 C71 69 59 66 48 67.5 Z" fill="#7A4826" />
      <ellipse cx="66" cy="66" rx="6.5" ry="2.2" fill="#2B1A10" transform="rotate(14 66 66)" />
      {/* riflessi */}
      <path d="M95 81 C102 78.5 110 80 113 83.5 C106 85.5 100 85 95 81 Z" fill="#E09A5C" />
      <path d="M17 70 C17 64 19 60 22 58" fill="none" stroke="#C98A52" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

function Stivaletto() {
  return (
    <svg {...SHOE_BOX}>
      <defs>
        <linearGradient id="hf-sti-b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7E4E2A" /><stop offset=".5" stopColor="#9C6338" /><stop offset="1" stopColor="#875530" /></linearGradient>
      </defs>
      {/* suola e tacco basso, leggermente rastremato */}
      <path d="M11 88 H121 C121 95.5 117 100 108 100 H40 L38.6 105 C38.2 106.6 37 107.4 35.4 107.4 H17.4 C15.6 107.4 14.4 106.4 14 104.6 Z" fill="#4A2A16" />
      {/* gambale e tomaia */}
      <path d="M18 18 C27 14.5 46 14.5 55 18 C55 31 56 45 59.5 56 C73 62 95 67.5 109 73.5 C118 77.5 120.5 83 120.5 88.5 C120.5 92 117.5 94 112 94 H19 C14.5 94 12.5 91 12.5 86 C12.5 72 14.5 60 14.5 46 C14.5 34 15.5 25 18 18 Z" fill="url(#hf-sti-b)" />
      {/* interno */}
      <ellipse cx="36.5" cy="18" rx="18.5" ry="4.6" fill="#2B2420" />
      <path d="M18 18 C27 22 46 22 55 18" fill="none" stroke="#B57A4A" strokeWidth="2.2" strokeLinecap="round" />
      {/* elastico laterale */}
      <path d="M29 23 C33 22 41 22 45 23 C44.5 35 44 47 42 59 C38.5 61 35 61 31.5 59 C30 47 29.4 35 29 23 Z" fill="#3A3A42" />
      <path d="M31 29 H43.6 M31.3 36 H43.4 M31.6 43 H43.2 M32 50 H42.8" stroke="#55555F" strokeWidth="1.6" />
      {/* linguetta dietro */}
      <path d="M15.5 21 L14.5 9.5 C14.4 8.3 15.3 7.5 16.4 7.5 H20 C21 7.5 21.8 8.3 21.8 9.3 L21.5 19" fill="#5E361A" />
      {/* riflessi */}
      <path d="M94 77 C102 75 111 77 114 81.5 C106 83.5 99 82 94 77 Z" fill="#C88550" />
      <path d="M50 26 C50.5 36 51.5 46 54 54" fill="none" stroke="#B57A4A" strokeWidth="2.4" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

function Sandalo() {
  return (
    <svg {...SHOE_BOX}>
      <defs>
        <linearGradient id="hf-san-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9C5F2E" /><stop offset="1" stopColor="#74431F" /></linearGradient>
      </defs>
      {/* spessore della suola */}
      <path d="M10 88 C10 80 21 75.5 40 75.5 C70 75.5 99 73 114 77 C123 79.5 124.5 87.5 119 92 C105 99 62 101 31 101 C17 101 10 96 10 88 Z" fill="#8F5E30" />
      {/* plantare visto dall'alto */}
      <path d="M10 83 C10 75 21 70.5 40 70.5 C70 70.5 99 68 114 72 C123 74.5 124.5 82 119 86.5 C105 93.5 62 95.5 31 95.5 C17 95.5 10 91 10 83 Z" fill="#E6BF8F" />
      <ellipse cx="32" cy="83" rx="15" ry="7" fill="#D6A874" />
      {/* fascia sulle dita */}
      <path d="M68 75 C69.5 55 104 52 112 75.5 L101 78 C97 63 81 63 80 76.5 Z" fill="url(#hf-san-s)" />
      <path d="M75 63 C83 56.5 98 56.5 105 64" fill="none" stroke="#C48A55" strokeWidth="2.2" strokeLinecap="round" />
      {/* cinturino alla caviglia */}
      <path d="M18 80 C15.5 61 24 48 39 46.5 C53 45 61.5 55 59 74 L50.5 75.5 C52.5 61 47 55 40 55.5 C31.5 56.5 26.5 65 27 80 Z" fill="url(#hf-san-s)" />
      <path d="M26 56 C30 51 36 49.5 42 50" fill="none" stroke="#C48A55" strokeWidth="2.2" strokeLinecap="round" />
      {/* fibbia */}
      <rect x="17" y="60" width="11" height="10" rx="2" fill="none" stroke="#E8B53A" strokeWidth="3" />
      <path d="M22.5 61 V69" stroke="#B8891E" strokeWidth="2" />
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
