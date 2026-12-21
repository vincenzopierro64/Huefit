// Voce della guida: nell'APK la sintesi vocale del telefono (ponte HueFitTTS in MainActivity),
// sul web quella del browser. Si spegne e riaccende col pulsante 🔊; la scelta resta salvata.
import { LANG } from "@/i18n";

const KEY = "huefit_voce";
const TAG = { it: "it-IT", en: "en-US", es: "es-ES", fr: "fr-FR", de: "de-DE", pt: "pt-PT" };
export const voiceOn = () => { try { return localStorage.getItem(KEY) !== "0"; } catch { return true; } };
export const setVoiceOn = (on) => { try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* */ } };

const bridge = () => (typeof window !== "undefined" && window.HueFitTTS) || null;
const web = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null);
export const voiceAvailable = () => !!(bridge() || web());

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

/** Legge il testo; onEnd viene chiamato quando la voce ha finito (o subito se non c'è voce) */
export function speak(text, onEnd) {
  stopVoice();
  const tag = TAG[LANG] || "en-US", id = ++seq;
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
  try { bridge()?.stop(); } catch { /* */ }
  try { web()?.cancel(); } catch { /* */ }
}
