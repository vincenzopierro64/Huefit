// Meteo di oggi da Open-Meteo (gratuito, senza account). La posizione è approssimata
// e serve solo per chiedere le temperature: non viene salvata né inviata altrove.
const AUTO = "huefit_meteo";
const CACHE = "huefit_meteo_oggi";

export const weatherAuto = () => { try { return localStorage.getItem(AUTO) === "1"; } catch { return false; } };
export const setWeatherAuto = (on) => { try { on ? localStorage.setItem(AUTO, "1") : localStorage.removeItem(AUTO); } catch { /* */ } };

const icon = (c) => (c <= 1 ? "☀️" : c <= 3 ? "⛅" : c <= 48 ? "🌫️" : c >= 95 ? "⛈️" : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "❄️" : "🌧️");

/** Stagione dei capi in base alla temperatura media della giornata */
export const seasonOfTemp = (max, min) => { const a = (max + min) / 2; return a >= 20 ? "estate" : a <= 10 ? "inverno" : "mezza"; };

function position() {
  return new Promise((ok, ko) => {
    if (!navigator.geolocation) { ko(new Error("nogeo")); return; }
    navigator.geolocation.getCurrentPosition((p) => ok(p.coords), (e) => ko(new Error(e.code === 1 ? "denied" : "nopos")),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 30 * 60 * 1000 });
  });
}

/** { max, min, icon, season } oppure errore "denied" | "nopos" | "nogeo" | "net" */
export async function todayWeather() {
  const day = new Date().toISOString().slice(0, 10);
  try { const c = JSON.parse(sessionStorage.getItem(CACHE) || "null"); if (c?.day === day) return c; } catch { /* */ }
  const { latitude, longitude } = await position();
  const r2 = (x) => Math.round(x * 10) / 10; // circa 10 km: basta per il meteo
  let j;
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${r2(latitude)}&longitude=${r2(longitude)}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=1`);
    if (!r.ok) throw new Error();
    j = await r.json();
  } catch { throw new Error("net"); }
  const max = Math.round(j.daily.temperature_2m_max[0]), min = Math.round(j.daily.temperature_2m_min[0]);
  const w = { day, max, min, icon: icon(j.daily.weather_code[0]), season: seasonOfTemp(max, min) };
  try { sessionStorage.setItem(CACHE, JSON.stringify(w)); } catch { /* */ }
  return w;
}
