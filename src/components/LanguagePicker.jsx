import { Globe } from "lucide-react";
import { LANGS, LANG, setLang } from "@/i18n";
import { TILE_BASE, TILE_ON, TILE_OFF } from "@/components/ChoiceGroup";

// Scelta della lingua (pagina dell'account): stesso stile dei riquadri del resto dell'app
export default function LanguagePicker() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
      <p className="flex items-center gap-2 font-semibold text-gray-800 text-sm"><Globe className="w-4 h-4" /> Lingua dell'app</p>
      <p className="text-xs text-gray-500 mt-0.5 mb-3">Al primo avvio uso la lingua del telefono.</p>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Lingua">
        {LANGS.map((l) => (
          <button key={l.code} type="button" aria-pressed={LANG === l.code} lang={l.code}
            onClick={() => LANG !== l.code && setLang(l.code)} className={`${TILE_BASE} ${LANG === l.code ? TILE_ON : TILE_OFF}`}>
            <span className="text-2xl leading-none" aria-hidden="true">{l.flag}</span>
            <span className="w-full text-center leading-tight">{l.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
