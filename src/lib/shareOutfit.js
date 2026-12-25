// Immagine dell'outfit da condividere (1080×1350, formato verticale adatto a WhatsApp e Instagram): si crea sul dispositivo.
import { ALL_COLORS } from "@/components/colorEngine";
import { APP_LINK } from "@/config";

const W = 1080, H = 1350, M = 64;
const R = "#E4572E", Y = "#F2C14E", T = "#2EC4B6", B = "#3A86FF";
const hex = (k) => ALL_COLORS[k]?.hex || "#cccccc";
const font = (w, px, fam = "Inter") => `${w} ${px}px ${fam}, system-ui, sans-serif`;

function rounded(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function mark(c, cx, cy, r) { // bottone del marchio
  [[R, -90], [Y, 0], [B, 90], [T, 180]].forEach(([col, a]) => {
    c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, (a * Math.PI) / 180, ((a + 90) * Math.PI) / 180); c.closePath(); c.fillStyle = col; c.fill();
  });
  c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = r * 0.035; c.setLineDash([r * 0.095, r * 0.075]); c.beginPath(); c.arc(cx, cy, r * 0.765, 0, 7); c.stroke(); c.setLineDash([]);
  const o = r * 0.223;
  c.fillStyle = "#111827"; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(cx + i * o, cy + j * o, r * 0.123, 0, 7); c.fill(); }
  c.strokeStyle = "#fff"; c.lineWidth = r * 0.059; c.lineCap = "round"; c.beginPath(); c.moveTo(cx - o, cy - o); c.lineTo(cx + o, cy + o); c.moveTo(cx + o, cy - o); c.lineTo(cx - o, cy + o); c.stroke();
}
function dot(c, cx, cy, r, colors) { // cerchio con i colori del capo, divisi come nell'app
  const n = colors.length;
  c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip();
  colors.forEach((k, i) => { c.fillStyle = hex(k); c.fillRect(cx - r + (2 * r * i) / n, cy - r, (2 * r) / n + 1, 2 * r); });
  c.restore();
  c.strokeStyle = "rgba(17,24,39,.16)"; c.lineWidth = 2.5; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
}
function lines(c, text, max, n) { // a capo su al massimo n righe
  const out = []; let cur = "";
  for (const w of text.split(" ")) { const t = cur ? `${cur} ${w}` : w; if (c.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t; }
  out.push(cur);
  if (out.length > n) { out.length = n; let l = out[n - 1]; while (l && c.measureText(`${l}…`).width > max) l = l.slice(0, -1); out[n - 1] = `${l}…`; }
  return out;
}

/** pieces: [{ label, colors: [codici] }], title: "Business · Sera"; avatar: { outfit, options, gender, isDressMode } */
export async function outfitImage({ pieces, title, avatar }) {
  await Promise.all([font(900, 60, "Nunito"), font(800, 40), font(700, 30), font(600, 26), font(500, 26)].map((f) => document.fonts?.load(f).catch(() => null)));
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  c.fillStyle = "#FAFAF9"; c.fillRect(0, 0, W, H);

  // intestazione
  mark(c, M + 38, 92, 38);
  c.textBaseline = "alphabetic"; c.textAlign = "left"; c.font = font(900, 62, "Nunito");
  const hue = c.measureText("Hue").width, x0 = M + 94;
  const g = c.createLinearGradient(x0, 0, x0 + hue, 0); [R, Y, T, B].forEach((k, i) => g.addColorStop(i / 3, k));
  c.fillStyle = g; c.fillText("Hue", x0, 114); c.fillStyle = "#111827"; c.fillText("fit", x0 + hue, 114);
  if (title) {
    c.font = font(700, 30); const tw = c.measureText(title).width + 52;
    c.fillStyle = "#111827"; rounded(c, W - M - tw, 60, tw, 64, 32); c.fill();
    c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(title, W - M - tw / 2, 103); c.textAlign = "left";
  }

  // avatar a sinistra, capi a destra
  const top = 168, bottom = H - 118, ch = bottom - top;
  c.fillStyle = "#fff"; rounded(c, M, top, W - 2 * M, ch, 44); c.fill(); c.strokeStyle = "#E5E7EB"; c.lineWidth = 2; c.stroke();
  let left = M + 48;
  try {
    const { renderAvatarCanvas, hasWebGL } = await import("@/components/OutfitAvatar3D");
    if (hasWebGL()) {
      const aw = 500, ah = ch - 40;
      c.drawImage(renderAvatarCanvas({ ...avatar, width: aw, height: ah }), M + 12, top + 20);
      left = M + 12 + aw + 14;
    }
  } catch { /* senza 3D l'immagine resta con i soli colori */ }
  const n = pieces.length, step = Math.min(150, (ch - 60) / n), r = Math.min(44, step * 0.34), wText = W - M - 28 - (left + 2 * r + 22);
  let y = top + (ch - step * n) / 2 + step / 2;
  for (const p of pieces) {
    dot(c, left + r, y, r, p.colors);
    const tx = left + 2 * r + 22;
    c.font = font(700, 33);
    const ls = lines(c, p.colors.map((k) => ALL_COLORS[k]?.label).join(" + "), wText, step > 112 ? 2 : 1), h = 28 + ls.length * 38;
    let ty = y - h / 2 + 20;
    c.fillStyle = "#6B7280"; c.font = font(600, 25); c.fillText(p.label, tx, ty);
    c.fillStyle = "#111827"; c.font = font(700, 33); for (const l of ls) { ty += 38; c.fillText(l, tx, ty); }
    y += step;
  }
  c.textAlign = "center"; c.fillStyle = "#6B7280"; c.font = font(500, 28); c.fillText("Colori abbinati con HueFit", W / 2, H - 52);
  return cv;
}

const bridge = () => (typeof window !== "undefined" && window.HueFitShare) || null;
export const shareText = () => `Ti piace questo outfit? L'ho abbinato con HueFit: ${APP_LINK}`;
const FILE = "HueFit-outfit.jpg";
const toBlob = (cv) => new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("blob"))), "image/jpeg", 0.92));

/** Il file pronto prima del tocco: alcuni browser aprono la condivisione solo subito dopo un gesto */
export async function prepareShare(cv) {
  const blob = await toBlob(cv), file = new File([blob], FILE, { type: "image/jpeg" });
  let native = false;
  try { native = !!bridge() || !!navigator.canShare?.({ files: [file] }); } catch { /* */ }
  return { cv, blob, file, native };
}
/** Apre la condivisione del telefono. Restituisce "ok", "cancel" o "error" */
export async function sendShare({ cv, file }) {
  const b = bridge();
  if (b) { try { return b.image(cv.toDataURL("image/jpeg", 0.92).split(",")[1], shareText()) ? "ok" : "error"; } catch { return "error"; } }
  try { await navigator.share({ files: [file], text: shareText() }); return "ok"; } catch (e) { return e?.name === "AbortError" ? "cancel" : "error"; }
}
export function downloadShare({ blob }) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = FILE; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
