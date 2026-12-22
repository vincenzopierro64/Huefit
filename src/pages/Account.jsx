import WardrobeGender from "@/components/WardrobeGender";
import { LANG } from "@/i18n";
import LanguagePicker from "@/components/LanguagePicker";
import ThemePicker from "@/components/ThemePicker";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Cloud, CloudOff, Mail, LogOut, Trash2, Check, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import BottomBar from "@/components/BottomBar";
import CenteredBlock from "@/components/CenteredBlock";
import FeedbackBox from "@/components/FeedbackBox";
import { useCloud, sendCode, verifyCode, signOut, deleteAccount, signInWithGoogle } from "@/lib/cloud";
import { useWardrobe } from "@/lib/wardrobe";
import { loadFavorites } from "@/lib/favorites";

function Privacy() {
  return (
    <details className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm text-sm text-gray-600">
      <summary className="font-semibold text-gray-800 cursor-pointer flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Privacy: cosa salviamo</summary>
      <ul className="mt-3 space-y-1.5 list-disc pl-5">
        <li>Solo la tua <b>email</b>, i <b>capi del guardaroba</b> e gli <b>outfit preferiti</b>.</li>
        <li>I dati stanno su server in <b>Unione Europea</b> (Francoforte) e li puoi leggere e modificare solo tu.</li>
        <li>Servono solo a ritrovare guardaroba e preferiti sui tuoi dispositivi: niente pubblicità, niente cessione a terzi.</li>
        <li>Puoi <b>eliminare l'account e tutti i dati</b> in qualsiasi momento da questa pagina.</li>
      </ul>
      <a href={LANG === "it" ? "privacy.html" : `privacy-${LANG}.html`} target="_blank" rel="noopener" className="inline-flex items-center min-h-[44px] mt-1 text-sm font-semibold text-sky-700 underline">Leggi l'informativa completa</a>
    </details>
  );
}

export default function Account() {
  const { enabled, google, user, status } = useCloud();
  const w = useWardrobe();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!enabled) return (
    <CenteredBlock>
      <CloudOff className="w-12 h-12 mx-auto text-gray-300" />
      <h1 className="text-xl font-bold text-gray-900">Account in arrivo</h1>
      <p className="text-sm text-gray-500">Presto potrai salvare guardaroba e preferiti online.</p>
      <WardrobeGender />
      <LanguagePicker />
      <ThemePicker />
      <BottomBar />
    </CenteredBlock>
  );

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const run = async (fn) => { setBusy(true); setError(null); try { await fn(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const onSend = () => run(async () => { await sendCode(email.trim()); setSent(true); toast.success("Codice inviato: controlla la tua email"); });
  const onVerify = () => run(async () => { await verifyCode(email.trim(), code.trim()); toast.success("Accesso effettuato: guardaroba e preferiti ora sono salvati online"); });

  if (user) {
    const saved = status.state === "saved" || status.state === "idle";
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 pb-40 space-y-5">
        <div className="text-center">
          <Cloud className="w-12 h-12 mx-auto text-emerald-500" />
          <h1 className="text-xl font-bold text-gray-900 mt-2">Il tuo account</h1>
          <p className="text-sm text-gray-500 mt-1">{user.email}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-2 text-sm">
          <p className="flex items-center gap-2 font-semibold text-gray-800">
            {saved ? <Check className="w-4 h-4 text-emerald-600" /> : <Cloud className="w-4 h-4 text-gray-400 animate-pulse" />}
            {status.state === "error" ? status.error : status.state === "saving" || status.state === "syncing" ? "Sincronizzazione in corso…" : "Tutto salvato online"}
          </p>
          <p className="text-gray-500">{w.items.length === 1 ? "1 capo" : `${w.items.length} capi`} nel guardaroba · {loadFavorites().length === 1 ? "1 outfit preferito" : `${loadFavorites().length} outfit preferiti`}. Li ritrovi su qualsiasi telefono o computer accedendo con questa email.</p>
        </div>
        <Privacy />
        <button type="button" onClick={() => run(async () => { await signOut(); toast("Sei uscito dall'account"); })}
          className="w-full min-h-[48px] rounded-2xl border border-gray-200 bg-white font-semibold text-gray-800 flex items-center justify-center gap-2">
          <LogOut className="w-4 h-4" /> Esci
        </button>
        <p className="text-xs text-gray-400 text-center -mt-2">Uscendo, i dati restano anche su questo telefono.</p>
        {!confirmDelete ? (
          <button type="button" onClick={() => setConfirmDelete(true)} className="w-full min-h-[44px] text-red-600 font-semibold flex items-center justify-center gap-2">
            <Trash2 className="w-4 h-4" /> Elimina account e dati online
          </button>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 space-y-3">
            <p className="text-sm text-red-800"><b>Vuoi davvero eliminare l'account?</b> Guardaroba e preferiti salvati online verranno cancellati per sempre (su questo telefono restano).</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setConfirmDelete(false)} className="flex-1 min-h-[44px] rounded-xl bg-white border border-gray-200 font-semibold">Annulla</button>
              <button type="button" disabled={busy} onClick={() => run(async () => { await deleteAccount(); toast("Account eliminato"); setConfirmDelete(false); })}
                className="flex-1 min-h-[44px] rounded-xl bg-red-600 text-white font-semibold">Elimina</button>
            </div>
          </div>
        )}
        {error && <p className="text-sm text-red-600 text-center">{error}</p>}
        <WardrobeGender />
      <LanguagePicker />
      <ThemePicker />
        <FeedbackBox email={user.email} />
        <BottomBar />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-40 space-y-5">
      <div className="text-center">
        <Cloud className="w-12 h-12 mx-auto text-sky-500" />
        <h1 className="text-xl font-bold text-gray-900 mt-2">Salva il tuo guardaroba online</h1>
        <p className="text-sm text-gray-600 mt-1">Senza account, capi e preferiti restano <b>solo su questo telefono</b>: li perdi se disinstalli l'app o cambi telefono, e non li vedi sul computer.</p>
      </div>
      {google && !sent && (
        <>
          <button type="button" disabled={busy} onClick={() => run(signInWithGoogle)}
            className="w-full min-h-[52px] rounded-2xl border border-gray-300 bg-white font-semibold text-gray-800 flex items-center justify-center gap-3 shadow-sm active:scale-[0.98]">
            <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            Continua con Google
          </button>
          <div className="flex items-center gap-3 text-xs text-gray-400"><span className="flex-1 h-px bg-gray-200" />oppure con la tua email<span className="flex-1 h-px bg-gray-200" /></div>
        </>
      )}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
        {!sent ? (
          <>
            <label className="block">
              <span className="text-xs font-medium text-gray-600">La tua email</span>
              <input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@esempio.it"
                className="mt-1.5 w-full min-h-[48px] rounded-xl border border-gray-200 px-4 text-base focus:outline-none focus:ring-2 focus:ring-gray-900" />
            </label>
            <p className="text-xs text-gray-500">Ti mando un codice via email: nessuna password da ricordare. Se è la prima volta, l'account si crea da solo.</p>
          </>
        ) : (
          <>
            <div className="flex items-start gap-2 text-sm text-gray-700"><Mail className="w-4 h-4 mt-0.5 shrink-0" /><p className="min-w-0 break-words">Ho inviato un codice a <b className="break-all">{email.trim()}</b>. Controlla anche lo spam.</p></div>
            <label className="block">
              <span className="text-xs font-medium text-gray-600">Codice ricevuto via email</span>
              <input inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="Scrivi tutte le cifre"
                className="mt-1.5 w-full min-h-[52px] rounded-xl border border-gray-200 px-3 text-2xl tracking-[0.25em] text-center font-bold placeholder:text-base placeholder:tracking-normal placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-gray-900" />
            </label>
            <button type="button" onClick={() => { setSent(false); setCode(""); }} className="text-xs font-semibold text-gray-500 underline">Cambia email o rimanda il codice</button>
          </>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
      <p className="text-xs text-gray-500 text-center">I capi che hai già inserito su questo telefono verranno aggiunti al tuo account: non perdi nulla.</p>
      <Privacy />
      <WardrobeGender />
      <LanguagePicker />
      <ThemePicker />
      <FeedbackBox />
      <BottomBar action={!sent
        ? { label: busy ? "Invio…" : "Invia codice", icon: Mail, iconLeft: true, onClick: onSend, disabled: busy || !validEmail }
        : { label: busy ? "Verifico…" : "Accedi", icon: Check, iconLeft: true, onClick: onVerify, disabled: busy || code.length < 6 }} />
    </div>
  );
}
