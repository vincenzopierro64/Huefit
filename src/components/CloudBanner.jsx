import { Link } from "react-router-dom";
import { CloudOff } from "lucide-react";
import { useCloud } from "@/lib/cloud";

// Avviso: senza account i dati restano solo su questo telefono
export default function CloudBanner({ what = "I tuoi capi" }) {
  const { enabled, user } = useCloud();
  if (!enabled || user) return null;
  return (
    <div className="flex items-start gap-3 bg-sky-50 border border-sky-200 rounded-2xl p-4">
      <CloudOff className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
      <div className="flex-1 text-sm text-sky-900">
        <p><b>{what} sono salvati solo su questo telefono.</b> Crea un account gratuito per non perderli se cambi telefono o disinstalli l'app, e per vederli anche sul computer.</p>
        <Link to="/Account" className="inline-flex mt-2 min-h-[40px] items-center rounded-xl bg-sky-600 px-4 text-sm font-semibold text-white">Crea un account</Link>
      </div>
    </div>
  );
}
