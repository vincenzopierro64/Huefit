import { icoNode } from "@/components/Ico";
// Selettore unico per tutta l'app (stesso aspetto ovunque):
// opzioni con icona → riquadri uguali (icona grande sopra, testo sotto), 3 per riga;
// fino a 3 opzioni senza icona → selettore segmentato a tutta larghezza.
// options: [{ key, label, icon? }]  (label può iniziare con un'emoji: "👔 Camicia")

export const TILE_ON = "bg-white text-gray-900 border-gray-900 ring-2 ring-gray-900 font-medium";
export const TILE_OFF = "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100";
export const TILE_BASE = "min-w-0 min-h-[64px] flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl text-xs border transition-all active:scale-95";
export const TILE_ICON = "text-2xl leading-none";

export function splitIcon(text) {
  const m = /^(\S+)\s+(.+)$/.exec(text);
  return m && !/\p{L}/u.test(m[1]) ? [m[1], m[2]] : [null, text];
}
// nei riquadri un nome come "Maglietta/Camicia" può andare a capo dopo la barra
const wrapName = (name) => name.replace(/\//g, "/\u200b");
// icona: o quella passata (anche un disegno), o l'emoji all'inizio dell'etichetta
const iconOf = (o) => (o.icon !== undefined ? [o.icon, o.label] : splitIcon(o.label));

export function Segmented({ options, value, onChange, label, className = "" }) {
  return (
    <div className={`flex gap-1 p-1 rounded-xl bg-gray-100 ${className}`} role="group" aria-label={label}>
      {options.map(({ key, label: optLabel, icon }) => {
        const [ic, name] = icon !== undefined ? [icon, optLabel] : splitIcon(optLabel);
        const on = value === key;
        return (
          <button key={key} type="button" aria-pressed={on} onClick={() => onChange(key)}
            className={`flex-1 min-w-0 flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs transition-all ${
              on ? "bg-white text-gray-900 font-semibold shadow-sm ring-1 ring-black/5" : "text-gray-500 hover:text-gray-800"}`}>
            {ic && <span aria-hidden="true" className="inline-flex">{icoNode(ic)}</span>}
            <span className="truncate">{name}</span>
          </button>
        );
      })}
    </div>
  );
}

// value può essere un array: in quel caso si possono scegliere più opzioni (stesso aspetto)
export default function ChoiceGroup({ label, options, value, onChange, columns = 3 }) {
  if (Array.isArray(value)) {
    const toggle = (k) => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k]);
    return (
      <div className="flex flex-col gap-1.5 min-w-0">
        {label && <p className="text-xs font-medium text-gray-600">{label}</p>}
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(columns, options.length)}, minmax(0, 1fr))` }} role="group" aria-label={label}>
          {options.map((o) => {
            const { key } = o; const [icon, name] = iconOf(o); const on = value.includes(key);
            return (
              <button key={key} type="button" aria-pressed={on} onClick={() => toggle(key)} className={`${TILE_BASE} ${on ? TILE_ON : TILE_OFF}`}>
                {icon && <span className={`${TILE_ICON} inline-flex items-center justify-center h-11`} aria-hidden="true">{icoNode(icon)}</span>}
                <span className="w-full text-center leading-tight">{wrapName(name)}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  const tiles = options.length > 3 || options.some((o) => iconOf(o)[0]);
  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      {label && <p className="text-xs font-medium text-gray-600">{label}</p>}
      {tiles ? (
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(columns, options.length)}, minmax(0, 1fr))` }} role="group" aria-label={label}>
          {options.map((o) => {
            const { key } = o; const [icon, name] = iconOf(o); const on = value === key;
            return (
              <button key={key} type="button" aria-pressed={on} onClick={() => onChange(key)} className={`${TILE_BASE} ${on ? TILE_ON : TILE_OFF}`}>
                {icon && <span className={`${TILE_ICON} inline-flex items-center justify-center h-11`} aria-hidden="true">{icoNode(icon)}</span>}
                <span className="w-full text-center leading-tight">{wrapName(name)}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <Segmented options={options} value={value} onChange={onChange} label={label} />
      )}
    </div>
  );
}
