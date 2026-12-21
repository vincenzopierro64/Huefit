import { useId, useMemo } from "react";
import { ALL_COLORS } from "./colorEngine";

// ─────────────────────────────────────────────────────────────
// Avatar illustrato in SVG: gratuito, istantaneo, offline.
// Ogni capo usa esattamente il colore (HEX) scelto dall'utente;
// nei capi di due o tre colori il secondo va su maniche, tesa o parte bassa, il terzo sui dettagli.
// ─────────────────────────────────────────────────────────────

const SKIN = "#EAE4DD";
const SKIN_LINE = "#D6CCC1";

function hexOf(key) {
  return key ? ALL_COLORS[key]?.hex || null : null;
}

function shade(hex, amount) {
  // amount < 0 scurisce, > 0 schiarisce
  if (!hex) return hex;
  const n = hex.replace("#", "");
  const num = parseInt(n.length === 3 ? n.split("").map((c) => c + c).join("") : n, 16);
  let r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
  const t = amount < 0 ? 0 : 255;
  const p = Math.abs(amount);
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function isLight(hex) {
  if (!hex) return false;
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 200;
}

// Restituisce { fill, stroke } per un capo, con un taglio obliquo se ha più colori
function usePaint(uid) {
  return (name, key1, key2, key3) => {
    const c1 = hexOf(key1);
    const c2 = hexOf(key2), c3 = c2 ? hexOf(key3) : null;
    if (!c1) return null;
    const stroke = isLight(c1) ? shade(c1, -0.28) : shade(c1, -0.22);
    if (c2) {
      return { fill: `url(#${uid}-${name})`, stroke, c1, c2, c3: c3 || c2, grad: { id: `${uid}-${name}`, c1, c2, c3 } };
    }
    return { fill: c1, stroke, c1, c2: c1, c3: c1 };
  };
}

function Gradients({ list }) {
  return (
    <defs>
      {list.filter(Boolean).map((g) => (
        <linearGradient key={g.id} id={g.id} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset={g.c3 ? 0.6 : 0.65} stopColor={g.c1} />
          <stop offset={g.c3 ? 0.6 : 0.65} stopColor={g.c2} />
          <stop offset={g.c3 ? 0.9 : 1} stopColor={g.c2} />
          <stop offset={g.c3 ? 0.9 : 1} stopColor={g.c3 || g.c2} />
        </linearGradient>
      ))}
      <radialGradient id="avatar-floor" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#000" stopOpacity="0.16" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

// ── Pezzi del corpo ─────────────────────────────────────────
const ARM_L = "M106,132 C92,162 82,200 79,240 C77,268 75,292 74,316";
const ARM_R = "M194,132 C208,162 218,200 221,240 C223,268 225,292 226,316";
const SLEEVE_SHORT_L = "M106,132 C98,146 90,160 87,176";
const SLEEVE_SHORT_R = "M194,132 C202,146 210,160 213,176";
const SLEEVE_LONG_L = "M106,132 C92,162 82,200 79,240 C77,264 76,286 75,306";
const SLEEVE_LONG_R = "M194,132 C208,162 218,200 221,240 C223,264 224,286 225,306";

const TORSO = "M106,113 Q150,104 194,113 L203,124 Q207,196 192,262 L108,262 Q93,196 97,124 Z";
const LEG_L = "M111,258 L149,258 L146,400 L141,546 L121,546 L115,400 Z";
const LEG_R = "M151,258 L189,258 L185,400 L179,546 L159,546 L154,400 Z";

function Shoes({ paint, style, female, heels, openToe }) {
  const p = paint || { fill: "#B8B2AA", stroke: "#9A938A" };
  const dashed = !paint ? "3 3" : undefined;
  if (style === "open") {
    // sandali: piede visibile + cinghie colorate
    return (
      <g>
        {[[131, -1], [169, 1]].map(([cx, dir]) => (
          <g key={cx}>
            <path d={`M${cx - 13},551 Q${cx},538 ${cx + 13},551 Q${cx + 12 * dir + (dir > 0 ? 4 : -4)},562 ${cx},562 Q${cx - 12},562 ${cx - 13},551 Z`} fill={SKIN} stroke={SKIN_LINE} />
            <path d={`M${cx - 15},563 L${cx + 15},563`} stroke={p.stroke} strokeWidth="4" strokeLinecap="round" />
            <path d={`M${cx - 12},549 Q${cx},543 ${cx + 12},549`} stroke={p.fill} strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d={`M${cx - 10},556 L${cx + 10},556`} stroke={p.fill} strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
      </g>
    );
  }
  if (female && heels) {
    return (
      <g>
        {[[131], [169]].map(([cx]) => (
          <g key={cx}>
            <path d={`M${cx - 4},562 L${cx - 2},574 L${cx + 2},574 L${cx + 2},562 Z`} fill={shade(p.stroke, -0.1)} />
            <path
              d={`M${cx - 12},548 Q${cx},${openToe ? 545 : 540} ${cx + 12},548 L${cx + 14},560 Q${cx},566 ${cx - 14},560 Z`}
              fill={p.fill} stroke={p.stroke} strokeWidth="1.5" strokeDasharray={dashed}
            />
            {openToe && <circle cx={cx} cy={560} r="3.5" fill={SKIN} />}
          </g>
        ))}
      </g>
    );
  }
  // scarpe chiuse (uomo o donna basse)
  return (
    <g>
      <path d="M118,547 Q119,538 132,538 Q147,540 151,553 Q152,563 135,564 L116,564 Q109,562 111,554 Z" fill={p.fill} stroke={p.stroke} strokeWidth="1.5" strokeDasharray={dashed} />
      <path d="M182,547 Q181,538 168,538 Q153,540 149,553 Q148,563 165,564 L184,564 Q191,562 189,554 Z" fill={p.fill} stroke={p.stroke} strokeWidth="1.5" strokeDasharray={dashed} />
      {!female && (
        <>
          <path d="M120,546 Q131,543 141,547" stroke={p.stroke} strokeWidth="1.2" fill="none" />
          <path d="M180,546 Q169,543 159,547" stroke={p.stroke} strokeWidth="1.2" fill="none" />
        </>
      )}
    </g>
  );
}

function Hat({ paint, style }) {
  if (!paint) return null;
  const { c1: fill, stroke } = paint;
  const brim = (d) => (paint.c2 !== fill ? paint.c2 : shade(fill, d)); // tesa, visiera e risvolto
  const s = style && style !== "none" ? style : "fedora";
  switch (s) {
    case "baseball":
      return (
        <g>
          <path d="M118,52 Q120,20 150,18 Q180,20 182,52 Z" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M150,50 Q186,46 212,56 Q200,62 150,56 Z" fill={brim(-0.12)} stroke={stroke} strokeWidth="1.5" />
          <circle cx="150" cy="19" r="3" fill={stroke} />
        </g>
      );
    case "beanie":
      return (
        <g>
          <path d="M118,54 Q118,14 150,12 Q182,14 182,54 Z" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <rect x="115" y="44" width="70" height="14" rx="6" fill={brim(-0.1)} stroke={stroke} strokeWidth="1.5" />
        </g>
      );
    case "beret":
      return (
        <g>
          <ellipse cx="146" cy="34" rx="40" ry="15" transform="rotate(-8 146 34)" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <circle cx="146" cy="20" r="3" fill={stroke} />
        </g>
      );
    case "bucket":
      return (
        <g>
          <path d="M122,48 Q122,16 150,16 Q178,16 178,48 Z" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M112,58 L122,46 L178,46 L188,58 Q150,64 112,58 Z" fill={brim(-0.1)} stroke={stroke} strokeWidth="1.5" />
        </g>
      );
    case "cowboy":
      return (
        <g>
          <path d="M124,44 Q122,14 136,16 Q150,24 164,16 Q178,14 176,44 Z" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M96,40 Q110,54 150,52 Q190,54 204,40 Q200,58 150,60 Q100,58 96,40 Z" fill={brim(-0.1)} stroke={stroke} strokeWidth="1.5" />
        </g>
      );
    default: // fedora
      return (
        <g>
          <path d="M124,46 Q122,16 150,14 Q178,16 176,46 Z" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M140,18 Q150,26 160,18" stroke={stroke} strokeWidth="1.5" fill="none" />
          <rect x="123" y="38" width="54" height="7" fill={paint.c3 !== fill ? paint.c3 : shade(fill, -0.3)} />
          <ellipse cx="150" cy="47" rx="44" ry="7" fill={brim(-0.08)} stroke={stroke} strokeWidth="1.5" />
        </g>
      );
  }
}

export default function OutfitAvatar2D({ outfit = {}, options = {}, gender, isDressMode, bare = false }) {
  const uid = useId().replace(/:/g, "");
  const paint = usePaint(uid);
  const isFemale = gender === "donna";
  const {
    topType = "shirt",
    topSleeves = "long",
    jacketOpen = false,
    hatStyle = "none",
    pantsLength = "long",
    shoesStyle = "closed",
    heelType = "flat",
    heelOpen = "closed",
    bottomType = "pants",
  } = options;
  const isSkirt = isFemale && !isDressMode && bottomType === "gonna";

  const p = useMemo(() => ({
    top: paint("top", outfit.top_color, outfit.top_color2, outfit.top_color3),
    pants: paint("pants", outfit.pants_color, outfit.pants_color2, outfit.pants_color3),
    shoes: paint("shoes", outfit.shoes_color, outfit.shoes_color2, outfit.shoes_color3),
    socks: paint("socks", outfit.socks_color, outfit.socks_color2, outfit.socks_color3),
    belt: paint("belt", outfit.belt_color, outfit.belt_color2, outfit.belt_color3),
    jacket: paint("jacket", outfit.jacket_color, outfit.jacket_color2, outfit.jacket_color3),
    hat: paint("hat", outfit.hat_color, outfit.hat_color2, outfit.hat_color3),
    tie: paint("tie", outfit.tie_color, outfit.tie_color2, outfit.tie_color3),
    collant: paint("collant", outfit.collant_color, null),
    borsa: paint("borsa", outfit.borsa_color, outfit.borsa_color2, outfit.borsa_color3),
    gioielli: paint("gioielli", outfit.gioielli_color, null),
  }), [outfit, uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const grads = Object.values(p).map((x) => x?.grad);
  const top = p.top || { fill: "#F3F4F6", stroke: "#D1D5DB", c1: "#F3F4F6", c2: "#F3F4F6", c3: "#F3F4F6" };
  const showSleevesOfTop = !isDressMode && topSleeves !== "sleeveless";
  const showTie = !isFemale && !!p.tie && topType === "shirt";
  const shortPants = !isFemale ? pantsLength === "short" : (!isSkirt && pantsLength === "short");
  const pantsHem = shortPants ? 372 : 532;

  return (
    <div className={bare ? "" : "bg-white rounded-2xl border border-gray-100 p-5 shadow-sm"}>
      {!bare && <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 text-center">Avatar outfit</h4>}
      <div className="rounded-xl bg-gradient-to-b from-gray-50 to-gray-100 flex justify-center">
        <svg
          viewBox="0 0 300 600"
          className="w-full max-w-[280px] h-auto"
          role="img"
          aria-label="Anteprima illustrata dell'outfit con i colori scelti"
        >
          <Gradients list={grads} />
          <ellipse cx="150" cy="566" rx="80" ry="12" fill="url(#avatar-floor)" />

          {/* Gambe */}
          <path d={LEG_L} fill={SKIN} stroke={SKIN_LINE} />
          <path d={LEG_R} fill={SKIN} stroke={SKIN_LINE} />

          {/* Collant (donna) */}
          {isFemale && p.collant && (
            <g opacity="0.6">
              <path d={LEG_L} fill={p.collant.fill} />
              <path d={LEG_R} fill={p.collant.fill} />
            </g>
          )}

          {/* Calzini (uomo) */}
          {!isFemale && p.socks && shoesStyle !== "open" && (
            <g>
              <path d={`M121,${shortPants ? 470 : 524} L141,${shortPants ? 470 : 524} L141,548 L121,548 Z`} fill={p.socks.fill} stroke={p.socks.stroke} />
              <path d={`M159,${shortPants ? 470 : 524} L179,${shortPants ? 470 : 524} L179,548 L159,548 Z`} fill={p.socks.fill} stroke={p.socks.stroke} />
            </g>
          )}

          <Shoes paint={p.shoes} style={shoesStyle} female={isFemale} heels={heelType === "heels"} openToe={heelOpen === "open"} />

          {/* Parte inferiore */}
          {!isDressMode && !isSkirt && p.pants && (
            <path
              d={`M108,254 L192,254 Q195,300 189,330 L${shortPants ? 189 : 184},${pantsHem} L${shortPants ? 153 : 156},${pantsHem} L150,300 L${shortPants ? 147 : 144},${pantsHem} L${shortPants ? 111 : 116},${pantsHem} L111,330 Q105,300 108,254 Z`}
              fill={p.pants.fill} stroke={p.pants.stroke} strokeWidth="1.5" strokeLinejoin="round"
            />
          )}
          {!isDressMode && isSkirt && p.pants && (
            <path d="M110,254 L190,254 Q200,330 210,404 Q150,416 90,404 Q100,330 110,254 Z" fill={p.pants.fill} stroke={p.pants.stroke} strokeWidth="1.5" />
          )}
          {isDressMode && (
            <path d="M110,250 L190,250 Q204,330 216,418 Q150,432 84,418 Q96,330 110,250 Z" fill={top.c1} stroke={top.stroke} strokeWidth="1.5" />
          )}

          {/* Braccia */}
          <path d={ARM_L} stroke={SKIN_LINE} strokeWidth="23" fill="none" strokeLinecap="round" />
          <path d={ARM_R} stroke={SKIN_LINE} strokeWidth="23" fill="none" strokeLinecap="round" />
          <path d={ARM_L} stroke={SKIN} strokeWidth="21" fill="none" strokeLinecap="round" />
          <path d={ARM_R} stroke={SKIN} strokeWidth="21" fill="none" strokeLinecap="round" />
          <circle cx="74" cy="324" r="11" fill={SKIN} stroke={SKIN_LINE} />
          <circle cx="226" cy="324" r="11" fill={SKIN} stroke={SKIN_LINE} />

          {/* Collo */}
          <path d="M139,88 L161,88 L163,116 L137,116 Z" fill={SKIN} stroke={SKIN_LINE} />

          {/* Maniche del top */}
          {showSleevesOfTop && (
            <g>
              {[topSleeves === "long" ? SLEEVE_LONG_L : SLEEVE_SHORT_L, topSleeves === "long" ? SLEEVE_LONG_R : SLEEVE_SHORT_R].map((d, i) => (
                <g key={i}>
                  <path d={d} stroke={top.stroke} strokeWidth="27" fill="none" strokeLinecap="round" />
                  <path d={d} stroke={top.c2} strokeWidth="25" fill="none" strokeLinecap="round" />
                </g>
              ))}
            </g>
          )}

          {/* Busto (top o corpetto del vestito) */}
          <path
            d={isDressMode || topSleeves === "sleeveless" ? "M114,114 Q150,124 186,114 L198,126 Q206,196 192,262 L108,262 Q94,196 102,126 Z" : TORSO}
            fill={isDressMode ? top.c2 : top.c1} stroke={top.stroke} strokeWidth="1.5" strokeLinejoin="round"
          />

          {/* Dettagli top */}
          {!isDressMode && topType === "shirt" && (
            <g>
              <path d="M150,124 L150,256" stroke={top.stroke} strokeWidth="1.2" />
              {[146, 172, 198, 224].map((y) => <circle key={y} cx="153" cy={y} r="1.8" fill={top.stroke} />)}
              <path d="M136,108 L150,128 L140,132 L130,114 Z" fill={top.c3} stroke={top.stroke} strokeWidth="1.2" />
              <path d="M164,108 L150,128 L160,132 L170,114 Z" fill={top.c3} stroke={top.stroke} strokeWidth="1.2" />
            </g>
          )}
          {!isDressMode && topType === "tshirt" && (
            <path d="M136,112 Q150,128 164,112" stroke={top.stroke} strokeWidth="2.5" fill="none" />
          )}
          {isDressMode && <path d="M132,116 Q150,140 168,116" stroke={top.stroke} strokeWidth="2" fill={SKIN} />}

          {/* Cravatta */}
          {showTie && (
            <g>
              <path d="M145,124 L155,124 L153,134 L147,134 Z" fill={p.tie.fill} stroke={p.tie.stroke} />
              <path d="M147,134 L153,134 L159,226 L150,238 L141,226 Z" fill={p.tie.fill} stroke={p.tie.stroke} strokeWidth="1.2" />
            </g>
          )}

          {/* Cintura */}
          {p.belt && (
            <g>
              <rect x="107" y="250" width="86" height="11" rx="2" fill={p.belt.fill} stroke={p.belt.stroke} />
              <rect x="143" y="248" width="14" height="15" rx="2" fill="none" stroke="#B8A26A" strokeWidth="2.5" />
            </g>
          )}

          {/* Giacca / cappotto */}
          {p.jacket && (
            <g>
              {[SLEEVE_LONG_L, SLEEVE_LONG_R].map((d, i) => (
                <g key={i}>
                  <path d={d} stroke={p.jacket.stroke} strokeWidth="31" fill="none" strokeLinecap="round" />
                  <path d={d} stroke={p.jacket.c2} strokeWidth="29" fill="none" strokeLinecap="round" />
                </g>
              ))}
              {jacketOpen ? (
                <>
                  <path d="M132,110 L104,112 L95,124 Q90,210 102,304 L130,304 Q126,200 132,110 Z" fill={p.jacket.c1} stroke={p.jacket.stroke} strokeWidth="1.5" />
                  <path d="M168,110 L196,112 L205,124 Q210,210 198,304 L170,304 Q174,200 168,110 Z" fill={p.jacket.c1} stroke={p.jacket.stroke} strokeWidth="1.5" />
                  <path d="M132,110 L122,150 L130,170" stroke={p.jacket.stroke} strokeWidth="1.5" fill="none" />
                  <path d="M168,110 L178,150 L170,170" stroke={p.jacket.stroke} strokeWidth="1.5" fill="none" />
                </>
              ) : (
                <>
                  <path d="M150,206 L128,110 L104,112 L95,124 Q90,210 102,304 L151,304 Z" fill={p.jacket.c1} stroke={p.jacket.stroke} strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M150,206 L172,110 L196,112 L205,124 Q210,210 198,304 L149,304 Z" fill={p.jacket.c1} stroke={p.jacket.stroke} strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M128,110 L120,150 L140,168 L150,206" stroke={p.jacket.stroke} strokeWidth="1.5" fill="none" />
                  <path d="M172,110 L180,150 L160,168 L150,206" stroke={p.jacket.stroke} strokeWidth="1.5" fill="none" />
                  <circle cx="150" cy="232" r="2.6" fill={p.jacket.stroke} />
                  <circle cx="150" cy="262" r="2.6" fill={p.jacket.stroke} />
                </>
              )}
              <path d="M108,268 L128,268" stroke={p.jacket.stroke} strokeWidth="1.5" />
              <path d="M172,268 L192,268" stroke={p.jacket.stroke} strokeWidth="1.5" />
            </g>
          )}

          {/* Borsa (donna) */}
          {isFemale && p.borsa && (
            <g>
              <path d="M62,322 Q74,300 86,322" stroke={p.borsa.stroke} strokeWidth="3" fill="none" />
              <rect x="52" y="320" width="44" height="34" rx="6" fill={p.borsa.fill} stroke={p.borsa.stroke} strokeWidth="1.5" />
              <rect x="70" y="326" width="8" height="5" rx="1" fill="#C9B37E" />
            </g>
          )}

          {/* Testa */}
          <ellipse cx="150" cy="58" rx="29" ry="35" fill={SKIN} stroke={SKIN_LINE} />

          {/* Gioielli (donna) */}
          {isFemale && p.gioielli && (
            <g>
              <path d="M136,118 Q150,134 164,118" stroke={p.gioielli.fill} strokeWidth="2.5" fill="none" />
              <circle cx="150" cy="130" r="3.5" fill={p.gioielli.fill} stroke={p.gioielli.stroke} />
              <circle cx="121" cy="68" r="3" fill={p.gioielli.fill} stroke={p.gioielli.stroke} />
              <circle cx="179" cy="68" r="3" fill={p.gioielli.fill} stroke={p.gioielli.stroke} />
            </g>
          )}

          <Hat paint={p.hat} style={hatStyle} />
        </svg>
      </div>
      <p className="text-[11px] text-gray-400 text-center mt-3">
        Anteprima illustrativa con i colori esatti che hai scelto.
      </p>
    </div>
  );
}
