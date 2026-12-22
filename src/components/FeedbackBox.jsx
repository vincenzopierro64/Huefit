import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Lightbulb, Send, Loader2, Check } from "lucide-react";
import { sendFeedback } from "@/lib/report";
import { Ico } from "@/components/Ico";

/** "Hai un'idea per migliorare HueFit?": proposta libera, email facoltativa */
export default function FeedbackBox({ email: knownEmail = "" }) {
  const fromLink = new URLSearchParams(useLocation().search).get("idea") === "1";
  const [open, setOpen] = useState(fromLink);
  const box = useRef(null);
  useEffect(() => { if (fromLink) setTimeout(() => box.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 300); }, [fromLink]);
  const [text, setText] = useState("");
  const [email, setEmail] = useState(knownEmail);
  const [state, setState] = useState("idle"); // idle | busy | done | error
  const send = async () => {
    setState("busy");
    try { await sendFeedback(text, email); setState("done"); setText(""); } catch { setState("error"); }
  };
  if (state === "done") return (
    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm text-emerald-900 flex gap-3">
      <Check className="w-5 h-5 shrink-0 text-emerald-600" />
      <div className="flex-1"><p className="font-semibold">Grazie, proposta ricevuta!</p><p className="mt-0.5">La leggo con attenzione: le idee migliori entrano nelle prossime versioni.</p>
        <button type="button" onClick={() => setState("idle")} className="mt-1 min-h-[36px] font-semibold underline">Invia un'altra idea</button></div>
    </div>
  );
  return (
    <div ref={box} className="bg-white rounded-2xl border border-gray-100 shadow-sm scroll-mt-20">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        className="w-full min-h-[56px] px-4 flex items-center gap-3 text-left">
        <Ico e="💡" size="2.6rem" className="shrink-0" />
        <span className="flex-1"><span className="block font-semibold text-gray-800">Hai un'idea per migliorare HueFit?</span>
          <span className="block text-xs text-gray-500">Proponi una funzione o segnala cosa non ti convince</span></span>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-3">
          <label className="block">
            <span className="text-xs font-medium text-gray-600">La tua proposta</span>
            <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, 2000))} rows={4} placeholder="Es. vorrei poter aggiungere anche gli orologi…"
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-gray-900" />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-gray-600">Email, se vuoi una risposta (facoltativa)</span>
            <input type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@esempio.it"
              className="mt-1.5 w-full min-h-[48px] rounded-xl border border-gray-200 px-4 text-base focus:outline-none focus:ring-2 focus:ring-gray-900" />
          </label>
          {state === "error" && <p className="text-sm text-red-600">Non sono riuscito a inviarla. Controlla la connessione e riprova.</p>}
          <button type="button" onClick={send} disabled={text.trim().length < 5 || state === "busy"}
            className="w-full min-h-[48px] rounded-xl bg-gray-900 text-white font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-40">
            {state === "busy" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Invia la proposta
          </button>
        </div>
      )}
    </div>
  );
}
