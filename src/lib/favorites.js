// Preferiti salvati sul dispositivo; ogni modifica avvisa la sincronizzazione online
export const FAV_KEY = "outfitmatcher_favorites";
export const FAV_EVT = "huefit-favorites";
export function loadFavorites() {
  try { const v = JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}
export function saveFavorites(list, { silent = false } = {}) {
  try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch { /* */ }
  window.dispatchEvent(new CustomEvent(FAV_EVT, { detail: { silent } }));
}
