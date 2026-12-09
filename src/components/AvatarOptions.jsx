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

function ToggleGroup({ label, options, value, onChange }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-medium text-gray-600">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(({ key, label: optLabel }) => (
          <button
            key={key}
            type="button" aria-pressed={value === key} onClick={() => onChange(key)}
            className={`py-1.5 px-3 rounded-xl text-xs font-medium border transition-all ${
              value === key
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
            }`}
          >
            {optLabel}
          </button>
        ))}
      </div>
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

      {/* Giacca aperta/chiusa — solo se c'è una giacca */}
      {hasJacket && (
        <ToggleGroup
          label="Giacca"
          value={options.jacketOpen ? "open" : "closed"}
          onChange={(v) => set("jacketOpen", v === "open")}
          options={[
            { key: "closed", label: "🧥 Chiusa" },
            { key: "open",   label: "🧥 Aperta" },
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

      {/* Pantalone lungo/corto — solo se non dress mode */}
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