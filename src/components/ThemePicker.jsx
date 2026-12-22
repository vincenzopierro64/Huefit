import { useState } from "react";
import { getTheme, setTheme } from "@/lib/theme";
import ChoiceGroup from "@/components/ChoiceGroup";

/** Tema: Automatico (come il telefono), Chiaro o Scuro */
export default function ThemePicker() {
  const [t, setT] = useState(getTheme());
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <ChoiceGroup label="Tema dell'app" value={t} onChange={(v) => { setT(v); setTheme(v); }}
        options={[{ key: "auto", label: "Automatico", icon: "📱" }, { key: "chiaro", label: "Chiaro", icon: "☀️" }, { key: "scuro", label: "Scuro", icon: "🌙" }]} />
      <p className="mt-2 text-xs text-gray-500">Automatico segue il tema scelto nel telefono.</p>
    </div>
  );
}
