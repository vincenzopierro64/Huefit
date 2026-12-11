import ChoiceGroup from "@/components/ChoiceGroup";
import { GenderIcon } from "@/components/StyleIcons";
import { useWardrobe, setWardrobeGender } from "@/lib/wardrobe";

// Pagina dell'account: per chi è il guardaroba (si sceglie la prima volta nel guardaroba, qui si può cambiare)
export default function WardrobeGender() {
  const w = useWardrobe();
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
      <ChoiceGroup label="Il guardaroba è da" value={w.gender} onChange={(g) => setWardrobeGender(g)}
        options={[{ key: "uomo", label: "Uomo", icon: <GenderIcon gender="uomo" /> }, { key: "donna", label: "Donna", icon: <GenderIcon gender="donna" /> }]} />
      <p className="text-xs text-gray-500 mt-2">Vale per il guardaroba e per i suggerimenti. I capi già inseriti restano.</p>
    </div>
  );
}
