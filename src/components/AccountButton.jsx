import { Link } from "react-router-dom";
import { CircleUserRound } from "lucide-react";
import { useCloud } from "@/lib/cloud";

// In alto a destra: stato dell'account (punto verde = dati salvati online)
export default function AccountButton({ wrapper = "w-20 flex justify-end" }) {
  const { enabled, user } = useCloud();
  if (!enabled) return <div className={wrapper} />;
  return (
    <div className={wrapper}>
      <Link to="/Account" aria-label={user ? "Il tuo account" : "Accedi o crea un account"}
        className="relative flex items-center justify-center w-11 h-11 rounded-full text-gray-600 hover:bg-gray-100">
        <CircleUserRound className="w-6 h-6" />
        <span className={`absolute top-2 right-2 w-2.5 h-2.5 rounded-full border-2 border-white ${user ? "bg-emerald-500" : "bg-amber-400"}`} />
      </Link>
    </div>
  );
}
