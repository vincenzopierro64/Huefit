// Pannello opzioni personalizzazione avatar
// options: { topType, topSleeves, jacketOpen, hatStyle, pantsLength, shoesStyle, heelType, heelOpen }

import { SHOE_LABELS } from "@/engine/style";

const HAT_STYLES = [
  { key: "baseball", label: "⛹ Baseball" },
  { key: "fedora",   label: "🎩 Fedora" },
  { key: "beanie",   label: "🧢 Berretto" },
  { key: "beret",    label: "👒 Beret" },
  { key: "bucket",   label: "🪣 Bucket" },
  { key: "cowboy",   label: "🤠 Cowboy" },
];

// Separa l'eventuale emoji iniziale dal nome ("👔 Camicia" → ["👔", "Camicia"])
function splitIcon(text) {
  const m = /^(\S+)\s+(.+)$/.exec(text);
  return m && !/\p{L}/u.test(m[1]) ? [m[1], m[2]] : [null, text];
}

// Fino a 3 opzioni: selettore segmentato a tutta larghezza. Oltre: griglia di riquadri uguali (3 per riga).
function ToggleGroup({ label, options, value, onChange }) {
  const tiles = options.length > 3;
  return (
    <div className="flex flex-col gap-1.5 min-w-0" role="group" aria-label={label}>
      <p className="text-xs font-medium text-gray-600">{label}</p>
      {tiles ? (
        <div className="grid grid-cols-3 gap-2">
          {options.map(({ key, label: optLabel }) => {
            const [icon, name] = splitIcon(optLabel); const on = value === key;
            return (
              <button key={key} type="button" aria-pressed={on} onClick={() => onChange(key)}
                className={`min-w-0 flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-xl text-xs border transition-all active:scale-95 ${
                  on ? "bg-white text-gray-900 border-gray-900 ring-2 ring-gray-900 font-medium" : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"}`}>
                {icon && <span className="text-lg leading-none" aria-hidden="true">{icon}</span>}
                <span className="w-full truncate text-center">{name}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex gap-1 p-1 rounded-xl bg-gray-100">
          {options.map(({ key, label: optLabel }) => {
            const [icon, name] = splitIcon(optLabel); const on = value === key;
            return (
              <button key={key} type="button" aria-pressed={on} onClick={() => onChange(key)}
                className={`flex-1 min-w-0 flex items-center justify-center gap-1 py-2 px-1 rounded-lg text-xs transition-all ${
                  on ? "bg-white text-gray-900 font-semibold shadow-sm ring-1 ring-black/5" : "text-gray-500 hover:text-gray-800"}`}>
                {icon && <span aria-hidden="true">{icon}</span>}
                <span className="truncate">{name}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AvatarOptions({ options, onChange, gender, isDressMode, hasJacket, hasPants, hasHat, lockBottom = false, locks = {}, fitChoices = {}, shoeChoices = [] }) {
  const isFemale = gender === "donna";

  function set(key, val) {
    onChange({ ...options, [key]: val });
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-4">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Personalizza i capi</p>

      {/* Tipo top — nascosto in dress mode */}
      {!isDressMode && !locks.topType && (
        <ToggleGroup
          label="Tipo di top"
          value={options.topType}
          onChange={(v) => set("topType", v)}
          options={[
            { key: "shirt",  label: "👔 Camicia" },
            { key: "tshirt", label: "👕 T-shirt" },
          ]}
        />
      )}

      {/* Maniche — nascosto in dress mode */}
      {!isDressMode && !locks.topSleeves && (
        <ToggleGroup
          label="Maniche"
          value={options.topSleeves}
          onChange={(v) => set("topSleeves", v)}
          options={[
            { key: "long",      label: "Lunghe" },
            { key: "short",     label: "Corte" },
            { key: "sleeveless", label: "Canotta" },
          ]}
        />
      )}

      {/* Parte inferiore Pantalone/Gonna — solo donna, due pezzi */}
      {isFemale && !isDressMode && !lockBottom && (
        <ToggleGroup
          label="Parte inferiore"
          value={options.bottomType || "pants"}
          onChange={(v) => set("bottomType", v)}
          options={[
            { key: "pants", label: "👖 Pantalone" },
            { key: "gonna", label: "👗 Gonna" },
          ]}
        />
      )}

      {/* Giacca e pantalone: affiancati quando ci sono entrambi */}
      {(() => {
        const showJ = hasJacket;
        const showP = !isDressMode && hasPants && !locks.pantsLength && (!isFemale || (options.bottomType || "pants") !== "gonna");
        if (!showJ && !showP) return null;
        return (
          <div className={showJ && showP ? "grid grid-cols-2 gap-3" : ""}>
            {hasJacket && (
        <ToggleGroup
          label="Giacca"
          value={options.jacketOpen ? "open" : "closed"}
          onChange={(v) => set("jacketOpen", v === "open")}
          options={[
            { key: "closed", label: "Chiusa" },
            { key: "open",   label: "Aperta" },
          ]}
        />
      )}
            {!isDressMode && hasPants && !locks.pantsLength && (!isFemale || (options.bottomType || "pants") !== "gonna") && (
        <ToggleGroup
          label="Pantalone"
          value={options.pantsLength}
          onChange={(v) => set("pantsLength", v)}
          options={[
            { key: "long",  label: "Lungo" },
            { key: "short", label: "Corto" },
          ]}
        />
      )}
          </div>
        );
      })()}

      {/* Scarpe aperte/chiuse */}
      {shoeChoices.length > 1 && <ToggleGroup
        label="Tipo di scarpe"
        value={options.shoeType}
        onChange={(v) => set("shoeType", v)}
        options={shoeChoices.map((k) => ({ key: k, label: SHOE_LABELS[k] }))}
      />}

      {/* Opzioni tacco — solo donna, solo scarpe chiuse */}

      {/* Tacco aperto/chiuso — solo donna con tacchi */}
      {isFemale && options.shoeType === "decollete" && (
        <ToggleGroup
          label="Punta scarpa"
          value={options.heelOpen}
          onChange={(v) => set("heelOpen", v)}
          options={[
            { key: "closed", label: "Chiusa" },
            { key: "open",   label: "Aperta" },
          ]}
        />
      )}

      {/* Stile cappello — solo se c'è un cappello nell'outfit */}
      {hasHat && (
        <ToggleGroup
          label="Stile cappello"
          value={!options.hatStyle || options.hatStyle === "none" ? "fedora" : options.hatStyle}
          onChange={(v) => set("hatStyle", v)}
          options={HAT_STYLES}
        />
      )}
    </div>
  );
}