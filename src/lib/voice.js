// Voce della guida: frasi registrate con una voce neurale (Kokoro) in public/voce/<lingua>-<n>.mp3;
// per le lingue senza registrazione (tedesco) la sintesi vocale del telefono (ponte HueFitTTS) o del browser. Si spegne e riaccende col pulsante 🔊; la scelta resta salvata.
import { LANG } from "@/i18n";

const KEY = "huefit_voce";
const TAG = { it: "it-IT", en: "en-US", es: "es-ES", fr: "fr-FR", de: "de-DE", pt: "pt-PT" };
export const voiceOn = () => { try { return localStorage.getItem(KEY) !== "0"; } catch { return true; } };
export const setVoiceOn = (on) => { try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* */ } };

const bridge = () => (typeof window !== "undefined" && window.HueFitTTS) || null;
const web = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null);
const CLIPS = ["it", "en", "es", "fr", "pt"];
export const voiceAvailable = () => CLIPS.includes(LANG) || !!(bridge() || web());
let audio = null;

// la voce più naturale disponibile per la lingua (le voci "Google", "Natural", "Neural" suonano meglio)
function bestVoice(tag) {
  const vs = (web()?.getVoices() || []).filter((v) => v.lang?.replace("_", "-").toLowerCase().startsWith(tag.slice(0, 2)));
  const exact = vs.filter((v) => v.lang.replace("_", "-").toLowerCase() === tag.toLowerCase());
  const pool = exact.length ? exact : vs;
  return pool.find((v) => /natural|neural|online|google|premium|enhanced/i.test(v.name)) || pool.find((v) => v.localService === false) || pool[0] || null;
}

let seq = 0, current = null;
if (typeof window !== "undefined") {
  window.__huefitTTSDone = (id) => { if (current && String(current.id) === String(id)) { const { cb, blocked } = current; current = null; cb?.(!!blocked); } };
}

/** Legge la scheda n (1…7): registrazione se c'è, altrimenti sintesi vocale del testo.
 *  onEnd(bloccata) arriva quando la voce ha finito; bloccata = il browser non l'ha lasciata partire. */
export function speak(text, onEnd, n) {
  stopVoice();
  const tag = TAG[LANG] || "en-US", id = ++seq;
  if (n && CLIPS.includes(LANG)) {
    current = { id, cb: onEnd };
    const done = (blocked) => { if (current?.id === id) { if (blocked) current.blocked = true; window.__huefitTTSDone(id); } };
    audio = new Audio(`voce/${LANG}-${n}.mp3`);
    audio.onended = () => done(false);
    audio.onerror = () => done(false);
    audio.play().catch((e) => done(e?.name === "NotAllowedError"));
    return;
  }
  const b = bridge();
  if (b) {
    current = { id, cb: onEnd };
    try { b.speak(text, tag, String(id)); } catch { current = null; onEnd?.(); }
    return;
  }
  const s = web();
  if (!s) { onEnd?.(); return; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = tag; u.rate = 1; u.pitch = 1;
  const v = bestVoice(tag); if (v) u.voice = v;
  current = { id, cb: onEnd };
  const done = () => window.__huefitTTSDone(id);
  u.onend = done; u.onerror = done;
  s.speak(u);
  // il browser blocca la voce finché la persona non ha toccato la pagina: in quel caso si va avanti in silenzio
  setTimeout(() => { if (current?.id === id && !s.speaking && !s.pending) { current.blocked = true; done(); } }, 1500);
}

export function stopVoice() {
  current = null;
  if (audio) { try { audio.pause(); audio.src = ""; } catch { /* */ } audio = null; }
  try { bridge()?.stop(); } catch { /* */ }
  try { web()?.cancel(); } catch { /* */ }
}
