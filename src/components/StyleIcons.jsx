import { Ico, icoNode, BIG } from "@/components/Ico";
// Icone disegnate per HueFit, dove le emoji non bastano:
// simboli di genere (♂ ♀) e scarpe eleganti (mocassino, stivaletto, sandalo).
// Stessa dimensione delle emoji: 1em, quindi seguono la grandezza del testo intorno.

export const GENDER_COLOR = { uomo: "#38A3F5", donna: "#EC4899" };

export function GenderIcon({ gender, className = "", color }) {
  if (!color) return <Ico e={gender === "uomo" ? "male" : "female"} size="1em" className={className} />;
  const c = color;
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
const SHOE_BOX = { viewBox: "4 4 120 120", width: "1.12em", height: "1.12em", "aria-hidden": true };

// Vista di tre quarti dall'alto, come 👟 e 👞: il tallone in alto a sinistra, la punta in basso a destra;
// si vedono il fianco della scarpa (più scuro), la parte di sopra (più chiara), l'interno e lo spessore della suola.
function Mocassino() {
  return (
    <svg {...SHOE_BOX}>
      <defs>
        <linearGradient id="hf-m-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#C88A52" /><stop offset="1" stopColor="#A86A36" /></linearGradient>
        <linearGradient id="hf-m-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#94582B" /><stop offset="1" stopColor="#7A4520" /></linearGradient>
      </defs>
      {/* suola: spessore e tacco */}
      <path d="M9 72 C8 81 12 87 21 90 L92 112 C105 116 118 112 120 102 L120 96 L20 82 Z" fill="#3E2312" />
      <path d="M11 80 L13 93 C14 96 17 98 21 98.5 L37 101 L37 90 Z" fill="#2E190C" />
      {/* tomaia intera (parte di sopra) */}
      <path d="M10 72 C7 58 10 46 20 43 C30 40 44 44 54 46 C70 52 90 62 106 74 C116 82 121 90 120 97 C119 104 110 106 98 103 L21 83 C14 81 11 78 10 72 Z" fill="url(#hf-m-top)" />
      {/* fianco vicino */}
      <path d="M10 72 C10 64 12 58 16 56 C22 64 34 66 48 66 C64 74 84 84 104 92 C112 95 118 97 120 97 C119 104 110 106 98 103 L21 83 C14 81 11 78 10 72 Z" fill="url(#hf-m-side)" />
      {/* interno della scarpa */}
      <path d="M16 50 C18 42 30 40 44 45 C50 47 53 51 51 55 C46 60 30 60 20 57 C17 55 15.5 53 16 50 Z" fill="#2B2A30" />
      <path d="M17 49 C20 43 31 41.5 44 46" fill="none" stroke="#E2B07C" strokeWidth="2.6" strokeLinecap="round" />
      {/* fascetta con l'intaglio, sopra il collo del piede */}
      <path d="M50 51 C58 51 66 56 70 62 L63 73 C58 66 52 63 45 63 Z" fill="#7E4824" />
      <path d="M55 58 C58 59.5 61 62 62.5 65" stroke="#2B1A10" strokeWidth="3.2" strokeLinecap="round" />
      {/* cucitura a "U" del mocassino */}
      <path d="M68 58 C82 64 98 72 108 82 C104 88 92 88 80 82" fill="none" stroke="#7E4824" strokeWidth="2" strokeLinecap="round" />
      {/* riflessi */}
      <ellipse cx="100" cy="80" rx="9" ry="3.6" fill="#F0C08C" opacity=".75" transform="rotate(32 100 80)" />
      <path d="M24 64 C30 70 40 72 50 72" stroke="#A86A36" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".8" />
    </svg>
  );
}

function Stivaletto() {
  return (
    <svg {...SHOE_BOX}>
      <defs>
        <linearGradient id="hf-s-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B87A45" /><stop offset="1" stopColor="#97582A" /></linearGradient>
        <linearGradient id="hf-s-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7C4520" /><stop offset=".6" stopColor="#8E5328" /><stop offset="1" stopColor="#7A441F" /></linearGradient>
      </defs>
      {/* suola e tacco basso */}
      <path d="M14 86 C14 94 18 98 26 100 L94 114 C106 116 118 112 120 103 L120 97 L24 90 Z" fill="#3A2010" />
      <path d="M15 92 L17 104 C17.6 106.6 20 108 23 108 L38 108 L38 96 Z" fill="#2A170B" />
      {/* parte di sopra del piede verso la punta */}
      <path d="M46 56 C64 60 86 70 104 80 C115 86 121 92 120 98 C118 104 108 106 96 104 L46 92 Z" fill="url(#hf-s-top)" />
      {/* gambale e fianco */}
      <path d="M16 18 C24 12 42 12 50 17 C50 32 50 46 52 58 C70 70 92 82 112 92 C117 95 120 96 120 98 C118 104 108 106 96 104 L26 91 C18 89 14 85 14 78 C14 62 15 40 16 18 Z" fill="url(#hf-s-side)" />
      {/* bocca del gambale */}
      <ellipse cx="33" cy="17" rx="17.5" ry="6" fill="#2B2A30" transform="rotate(-4 33 17)" />
      <path d="M16.5 18 C20 12 44 10.5 49.5 16" fill="none" stroke="#D9A06A" strokeWidth="2.6" strokeLinecap="round" />
      {/* elastico laterale */}
      <path d="M26 26 C30 25 37 25 41 26.5 C41 40 40 52 37 63 C34 65 31 65 28 63 C27 51 26 39 26 26 Z" fill="#34343C" />
      <path d="M27 33 H40.6 M27.2 41 H40.4 M27.6 49 H39.8 M28.2 57 H38.8" stroke="#4E4E58" strokeWidth="1.6" />
      {/* linguetta dietro */}
      <path d="M18 16 L17.4 10.5 C17.3 9.2 18.2 8.4 19.4 8.4 H23 C24.2 8.4 25 9.2 24.9 10.4 L24.4 14" fill="#5E361A" />
      {/* riflessi */}
      <ellipse cx="102" cy="88" rx="9" ry="3.4" fill="#E9B482" opacity=".75" transform="rotate(28 102 88)" />
      <path d="M46 24 C46.5 36 47 46 48.6 56" stroke="#B07443" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function Sandalo() {
  return (
    <svg {...SHOE_BOX}>
      <defs>
        <linearGradient id="hf-d-strap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9693A" /><stop offset="1" stopColor="#7A4520" /></linearGradient>
      </defs>
      {/* spessore della suola, in diagonale */}
      <path d="M8 66 C6 76 12 84 26 88 L94 108 C108 112 120 108 121 98 L121 92 C118 100 108 102 94 98 L26 78 C14 74 9 72 8 66 Z" fill="#8C5A2E" />
      {/* plantare visto dall'alto */}
      <path d="M8 66 C6 56 14 50 28 52 L96 70 C114 76 122 84 121 92 C120 100 108 102 94 98 L26 78 C14 74 9 72 8 66 Z" fill="#EBC79A" />
      <path d="M14 64 C14 58 20 56 28 57.5 L44 61.5 C50 63.5 50 70 44 70 L26 66.5 C18 65 14 66 14 64 Z" fill="#DDB07C" />
      {/* fascia sulle dita, con spessore */}
      <path d="M70 70 C72 54 96 52 108 74 L102 78 C94 62 80 62 78 76 Z" fill="url(#hf-d-strap)" />
      <path d="M71 70 C73 56 94 54 106 72" fill="none" stroke="#C98D58" strokeWidth="2.2" strokeLinecap="round" />
      {/* cinturino del tallone e della caviglia */}
      <path d="M12 64 C10 46 22 34 38 35 C50 36 56 46 52 64 L45 64 C48 50 44 43 37 43 C26 43 19 51 20 64 Z" fill="url(#hf-d-strap)" />
      <path d="M17 52 C21 42 30 38 40 39" fill="none" stroke="#C98D58" strokeWidth="2.2" strokeLinecap="round" />
      {/* fibbia */}
      <rect x="12.6" y="47" width="9" height="8" rx="1.8" fill="#E8B53A" />
      <rect x="15" y="49.2" width="4.2" height="3.6" rx="1" fill="#8C5A2E" />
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
const SHOE_ICO = { stringate: "shoe", mocassini: "loafer", sneakers: "sneaker", stivaletti: "boot", sandali: "sandal", decollete: "heels", ballerine: "ballet" };
export function shoeIcon(type, emoji) {
  return SHOE_ICO[type] ? <Ico e={SHOE_ICO[type]} size={BIG} /> : icoNode(emoji);
}

// ── Icone dei capi (stesso stile delle emoji, griglia 128×128) ──
const PIECE_BOX = { viewBox: "4 4 120 120", width: "1.15em", height: "1.15em", "aria-hidden": true };

function Giubbotto() {
  return (
    <svg {...PIECE_BOX}>
      <defs>
        <linearGradient id="hf-gb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5E7046" /><stop offset=".5" stopColor="#6F8352" /><stop offset="1" stopColor="#566843" /></linearGradient>
      </defs>
      {/* maniche */}
      <path d="M30 30 C20 33 15 42 14 54 L11 94 H27 L31 58 Z" fill="#5A6B42" />
      <path d="M98 30 C108 33 113 42 114 54 L117 94 H101 L97 58 Z" fill="#5A6B42" />
      {/* polsini a costine */}
      <rect x="10" y="92" width="18" height="11" rx="3" fill="#2F3A24" />
      <rect x="100" y="92" width="18" height="11" rx="3" fill="#2F3A24" />
      {/* corpo */}
      <path d="M30 30 L50 22 C54 29 74 29 78 22 L98 30 L97 98 H31 Z" fill="url(#hf-gb)" />
      {/* collo e fondo a costine, con riga arancio */}
      <path d="M48 20 C53 29 75 29 80 20 L84 23 C78 35 50 35 44 23 Z" fill="#2F3A24" />
      <rect x="29" y="95" width="70" height="13" rx="3" fill="#2F3A24" />
      <path d="M31 100 H97" stroke="#E07A2E" strokeWidth="2" />
      <path d="M12 97 H26 M102 97 H116" stroke="#E07A2E" strokeWidth="1.6" />
      {/* zip */}
      <path d="M64 30 V96" stroke="#C9CDD2" strokeWidth="2.6" />
      <rect x="61" y="40" width="6" height="9" rx="1.5" fill="#E3E6EA" />
      {/* tasche */}
      <path d="M38 64 L48 82" stroke="#3E4C2E" strokeWidth="3" strokeLinecap="round" />
      <path d="M90 64 L80 82" stroke="#3E4C2E" strokeWidth="3" strokeLinecap="round" />
      {/* riflesso */}
      <path d="M38 36 C36 50 36 66 38 84" stroke="#8FA26E" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".6" />
    </svg>
  );
}

function Cintura() {
  return (
    <svg {...PIECE_BOX}>
      {/* fianco del rotolo */}
      <path fillRule="evenodd" d="M16 70 a48 24 0 1 0 96 0 a48 24 0 1 0 -96 0 Z M32 70 a32 14 0 1 0 64 0 a32 14 0 1 0 -64 0 Z" fill="#5A3420" />
      {/* faccia superiore */}
      <path fillRule="evenodd" d="M16 62 a48 24 0 1 0 96 0 a48 24 0 1 0 -96 0 Z M32 62 a32 14 0 1 0 64 0 a32 14 0 1 0 -64 0 Z" fill="#8A5530" />
      <path d="M22 56 C30 44 50 39 70 40" fill="none" stroke="#B27341" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="64" cy="62" rx="40" ry="19" fill="none" stroke="#6E4222" strokeWidth="1.2" />
      {/* punta della cintura con i fori */}
      <path d="M44 84 L84 84 C90 84 94 88 94 92 L94 96 L44 96 Z" fill="#7A4826" />
      <circle cx="70" cy="90" r="1.8" fill="#2B1A10" /><circle cx="78" cy="90" r="1.8" fill="#2B1A10" /><circle cx="86" cy="90" r="1.8" fill="#2B1A10" />
      {/* fibbia */}
      <rect x="34" y="79" width="22" height="22" rx="4" fill="none" stroke="#D9DDE2" strokeWidth="4.5" />
      <rect x="34" y="79" width="22" height="22" rx="4" fill="none" stroke="#9AA1A9" strokeWidth="1.2" />
      <path d="M45 81 V99" stroke="#C3C8CE" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Cravatta() {
  return (
    <svg {...PIECE_BOX}>
      <defs>
        <clipPath id="hf-tie"><path d="M54 30 H74 L84 98 L64 118 L44 98 Z" /></clipPath>
      </defs>
      {/* lama */}
      <path d="M54 30 H74 L84 98 L64 118 L44 98 Z" fill="#1F3A68" />
      <g clipPath="url(#hf-tie)" stroke="#C0392B" strokeWidth="5">
        <path d="M30 46 L98 14 M30 64 L98 32 M30 82 L98 50 M30 100 L98 68 M30 118 L98 86 M30 136 L98 104" />
      </g>
      <path d="M57 34 L49 96" stroke="#3B5A8F" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      {/* nodo */}
      <path d="M50 10 H78 L72 32 H56 Z" fill="#17305A" />
      <path d="M53 13 H75" stroke="#3B5A8F" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** Maglietta e camicia affiancate, per "Maglietta/Camicia" */
function MagliaCamicia() {
  return (
    <span style={{ display: "inline-flex", alignItems: "flex-end", lineHeight: 1 }} aria-hidden="true">
      <Ico e="tshirt" size="1.2em" />
      <Ico e="shirt" size="1.2em" className="-ml-[.3em]" />
    </span>
  );
}

// Cappelli: stessa forma che si vede sull'avatar
const HATS = {
  baseball: <><path d="M22 74 C22 40 42 24 64 24 C86 24 100 42 100 72 Z" fill="#2F6FD0" /><path d="M64 24 C58 38 56 56 57 74" fill="none" stroke="#1E4F9C" strokeWidth="3" /><path d="M56 72 C78 66 110 70 121 84 C122 89 116 91 110 89 C94 83 76 82 54 84 Z" fill="#1E4F9C" /><path d="M22 74 H70 V84 H26 C23 84 22 80 22 74 Z" fill="#2559AE" /><circle cx="64" cy="23" r="4.5" fill="#1E4F9C" /></>,
  fedora: <><path d="M34 76 C34 50 36 30 48 28 C56 27 60 35 64 35 C68 35 72 27 80 28 C92 30 94 50 94 76 Z" fill="#8A6A48" /><path d="M33 64 H95 L96 78 H32 Z" fill="#33251A" /><path d="M6 78 C22 72 40 77 64 77 C88 77 106 72 122 78 C116 92 92 96 64 96 C36 96 12 92 6 78 Z" fill="#735539" /></>,
  beanie: <><path d="M26 78 C24 42 42 20 64 20 C86 20 104 42 102 78 Z" fill="#D9483B" /><path d="M46 28 C40 42 38 58 38 76 M64 21 V76 M82 28 C88 42 90 58 90 76" fill="none" stroke="#B5352A" strokeWidth="4" /><rect x="19" y="72" width="90" height="30" rx="11" fill="#B5352A" /><path d="M35 77 V97 M50 77 V97 M64 77 V97 M78 77 V97 M93 77 V97" stroke="#94271E" strokeWidth="4" strokeLinecap="round" /></>,
  beret: <><path d="M66 26 L70 14" stroke="#1C1C24" strokeWidth="5" strokeLinecap="round" /><path d="M12 62 C6 38 38 22 70 25 C104 28 126 50 118 72 C114 84 96 82 88 80 L34 74 C22 74 14 70 12 62 Z" fill="#34343F" /><path d="M32 70 C52 78 72 82 92 80 L90 92 C70 94 50 90 34 82 Z" fill="#1C1C24" /></>,
  bucket: <><path d="M36 66 C37 42 40 28 50 26 C58 24 70 24 78 26 C88 28 91 42 92 66 Z" fill="#8D9B5A" /><path d="M36 62 H92 L118 96 C100 106 28 106 10 96 Z" fill="#74824A" /><path d="M30 76 C50 82 78 82 98 76 M22 87 C46 95 82 95 106 87" fill="none" stroke="#5D6939" strokeWidth="2.6" /></>,
  cowboy: <><path d="M36 76 C36 48 38 24 50 22 C57 21 60 31 64 31 C68 31 71 21 78 22 C90 24 92 48 92 76 Z" fill="#B07A45" /><path d="M35 64 H93 L94 77 H34 Z" fill="#5A3A1E" /><path d="M4 46 C12 66 34 78 64 78 C94 78 116 66 124 46 C126 76 100 98 64 98 C28 98 2 76 4 46 Z" fill="#966335" /></>,
};
const HAT_LABELS = { baseball: "Cappellino", fedora: "Fedora", beanie: "Berretto di lana", beret: "Basco", bucket: "Pescatore", cowboy: "Cowboy" };
export const hatOptions = () => Object.keys(HATS).map((key) => ({ key, label: HAT_LABELS[key], icon: <svg viewBox="0 6 128 112" width="1.3em" height="1.14em" aria-hidden="true">{HATS[key]}</svg> }));

const PIECE_ICON = { top: MagliaCamicia };
const PIECE_EMOJI = { shoes: "sneaker", hat: "cap", jacket: "jacket", belt: "belt", tie: "tie", bottom: null };

/** Icona di un tipo di capo: disegno, emoji nuova o quella di partenza */
export function pieceIcon(key, emoji) {
  const C = PIECE_ICON[key];
  return C ? <C /> : icoNode(PIECE_EMOJI[key] || emoji);
}
/** Opzione per i selettori a partire da un'etichetta tipo "👕 Maglietta/Camicia" */
export function pieceOption(key, label) {
  const m = /^(\S+)\s+(.+)$/.exec(label);
  return { key, label: m ? m[2] : label, icon: pieceIcon(key, m ? m[1] : null) };
}
