// Pannello opzioni personalizzazione avatar
// options: { topType, topSleeves, jacketOpen, hatStyle, pantsLength, shoesStyle, heelType, heelOpen }

import { SHOE_LABELS } from "@/engine/style";
import { shoeOption } from "@/components/StyleIcons";
import ToggleGroup from "@/components/ChoiceGroup";

const HAT_STYLES = [
  { key: "baseball", label: "⛹ Baseball" },
  { key: "fedora",   label: "🎩 Fedora" },
  { key: "beanie",   label: "🧢 Berretto" },
  { key: "beret",    label: "👒 Beret" },
  { key: "bucket",   label: "🪣 Bucket" },
  { key: "cowboy",   label: "🤠 Cowboy" },
];

export default function AvatarOptions({ options, onChange, gender, isDressMode, hasJacket, hasPants, hasHat, lockBottom = false, locks = {}, fitChoices = {}, shoeChoices = [] }) {
  const isFemale = gender === "donna";

  function set(key, val) {
    onChange({ ...options, [key]: val });
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-4">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Personalizza i capi</p>

      {/* Il tipo di top si sceglie nella scheda della maglietta (stesso selettore), qui non si ripete */}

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
        options={shoeChoices.map((k) => shoeOption(k, SHOE_LABELS))}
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