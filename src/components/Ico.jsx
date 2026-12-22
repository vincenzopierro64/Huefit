// Icone HueFit in stile "3D morbido" (clay): forme piene con luce e ombra morbide.
// Sostituiscono le emoji in tutta l'app: <Ico e="👕" /> disegna la maglietta; un'emoji senza disegno resta com'è.
// Griglia 24×24; ogni icona: colore, forme piene (b) e dettagli a linea (d).
// b: stringa SVG oppure [stringa, colore proprio]; d: percorso oppure [percorso, colore, spessore].
import { isValidElement } from "react";
import { useDarkTheme } from "@/lib/theme";

const shade = (h, f) => {
  const n = parseInt(h.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
};

const CLOUD = "<path d='M6.5 19.5a4 4 0 0 1-.6-8 5.6 5.6 0 0 1 10.8 1.4 3.4 3.4 0 0 1 .8 6.6z'/>";
const HEART = "<path d='M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z'/>";
const SUN = ["M12 2.5v2", "M12 19.5v2", "M2.5 12h2", "M19.5 12h2", "M5.3 5.3l1.4 1.4", "M17.3 17.3l1.4 1.4", "M5.3 18.7l1.4-1.4", "M17.3 6.7l1.4-1.4"];

const I = {
  wardrobe: { c: "#C98D58", b: ["<rect x='4.5' y='3' width='15' height='17' rx='2'/>"], d: ["M12 3v17", "M10 11.5v1.5", "M14 11.5v1.5", "M6.5 20v1.5", "M17.5 20v1.5"] },
  home: { c: "#5B8DEF", b: ["<path d='M3.5 11 12 4l8.5 7v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z'/>"], d: ["M10 21v-6h4v6"] },
  heart: { c: "#EF4F6B", b: [HEART] },
  heartWhite: { c: "#D3D9E3", b: [HEART] },
  account: { c: "#7C6CF0", b: ["<circle cx='12' cy='12' r='9'/>"], d: ["M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0", "M6.5 18.5c1.3-2.3 3.2-3.5 5.5-3.5s4.2 1.2 5.5 3.5"] },
  bolt: { c: "#F5B83A", b: ["<path d='M13.5 2.5 5 13.5h6l-1.5 8 8.5-11h-6z'/>"] },
  wand: { c: "#A86CF0", b: ["<path d='M16 3.5l1.2 2.8 2.8 1.2-2.8 1.2L16 11.5l-1.2-2.8-2.8-1.2 2.8-1.2z'/>", ["<path d='M3.2 19.4 12.4 10.2l1.4 1.4-9.2 9.2z'/>", "#5B4A8A"]], d: [["M5.5 6.5v2", "#F5B83A"], ["M4.5 7.5h2", "#F5B83A"], ["M18.5 15.5v2", "#F5B83A"], ["M17.5 16.5h2", "#F5B83A"]] },
  sparkles: { c: "#F5B83A", b: ["<path d='M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6z'/>", "<path d='M18 13l.9 2.1 2.1.9-2.1.9L18 19l-.9-2.1L15 16l2.1-.9z'/>"] },
  male: { c: "#38A3F5", b: ["<circle cx='10' cy='14' r='5.5'/>"], d: [["M14 10l6-6", null, 2.4], ["M15 4h5v5", null, 2.4], ["M10 14h.01", "#ffffff", 0]] },
  female: { c: "#EC4899", b: ["<circle cx='12' cy='9' r='5.5'/>"], d: [["M12 14.5V22", null, 2.4], ["M9 18.5h6", null, 2.4]] },
  sun: { c: "#F5A524", b: ["<circle cx='12' cy='12' r='4.8'/>"], d: SUN.map((p) => [p, "#F5A524", 2]) },
  sunBright: { c: "#F08A4B", b: ["<circle cx='12' cy='12' r='4.8'/>"], d: SUN.map((p) => [p, "#F08A4B", 2]) },
  moon: { c: "#6C6FE8", b: ["<path d='M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z'/>"] },
  sunset: { c: "#F08A4B", b: ["<path d='M5 16a7 7 0 0 1 14 0z'/>"], d: [["M2.5 16h19", "#F08A4B", 2], ["M5.5 19.5h13", "#F5B83A", 2], ["M12 4.5v2.5", "#F08A4B", 2], ["M4.8 8.8l1.6 1.4", "#F08A4B", 2], ["M19.2 8.8l-1.6 1.4", "#F08A4B", 2]] },
  bowtie: { c: "#2F3440", dark: "#9AA3B2", b: ["<path d='M3.5 7.5l7 3.3v2.4l-7 3.3z'/>", "<path d='M20.5 7.5l-7 3.3v2.4l7 3.3z'/>", "<rect x='10.3' y='9.8' width='3.4' height='4.4' rx='1'/>"] },
  briefcase: { c: "#9A6A3E", b: ["<rect x='3' y='7.5' width='18' height='12' rx='2'/>"], d: ["M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5", "M3 12.5h18", "M11 12.5v1.5h2v-1.5"] },
  cap: { c: "#3FA3E8", b: ["<path d='M3.5 15c0-5 3.8-8.5 8.5-8.5s8.5 3.5 8.5 8.5z'/>", "<path d='M12 15h9.5a1.8 1.8 0 0 1 0 3.2H12z'/>"], d: ["M12 6.5c-1 2.6-1.3 5.4-1 8.5"] },
  tshirt: { c: "#4FB3E8", b: ["<path d='M8.5 3.5 3 6.5l2 4 2.5-1V20.5h9V9.5l2.5 1 2-4-5.5-3a3.5 3.5 0 0 1-7 0z'/>"] },
  shirt: { c: "#C9DCF3", dc: "#5F7DA6", b: [["<path d='M7.4 4.3 3.5 6.3 1.7 19.6l3.2.5 2-9.4z'/>", "#B9CFEC"], ["<path d='M16.6 4.3l3.9 2 1.8 13.3-3.2.5-2-9.4z'/>", "#B9CFEC"], "<path d='M7.2 4h9.6l.7 16.6H6.5z'/>", ["<path d='M8.2 3.4 12 6.3l-1.7 2.5-2.9-3.6z'/>", "#FFFFFF"], ["<path d='M15.8 3.4 12 6.3l1.7 2.5 2.9-3.6z'/>", "#FFFFFF"]], d: [["M12 6.8v13.8", null, 1], ["M12.9 10.2h.01", null, 1.5], ["M12.9 13.4h.01", null, 1.5], ["M12.9 16.6h.01", null, 1.5], ["M14.5 10.8h2v2.2h-2z", null, 1], ["M2 18.2l3.1.5", null, 1.3], ["M22 18.2l-3.1.5", null, 1.3]] },
  pants: { c: "#2F5BB8", b: ["<path d='M6.5 3h11l1.5 18h-4.5L12 9.5 9.5 21H5z'/>"], d: ["M6.5 6h11"] },
  skirt: { c: "#E25C8B", b: ["<path d='M7.5 4h9l4 15.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z'/>"], d: ["M7.5 7h9", "M10 10l-1.5 10", "M14 10l1.5 10"] },
  dress: { c: "#9B6CE0", b: ["<path d='M9 2.5v4L7.5 11 4 21h16l-3.5-10L15 6.5v-4z'/>"], d: ["M9 6.5h6", "M7.5 11h9"] },
  jacket: { c: "#35558C", b: [["<path d='M6.6 4.6 3.2 6.8 1.9 19.4h3.4l1.6-8.6z'/>", "#28426F"], ["<path d='M17.4 4.6l3.4 2.2 1.3 12.6h-3.4l-1.6-8.6z'/>", "#28426F"], "<path d='M7 4h10l1 16.6h-5.4L12 19l-.6 1.6H6z'/>", ["<path d='M9.6 4h4.8L12 8.6z'/>", "#F4F6FA"], ["<path d='M7.3 4.2 12 8.6l-1.4 4.4-1.7-4.2.9-1.1z'/>", "#4A6CA8"], ["<path d='M16.7 4.2 12 8.6l1.4 4.4 1.7-4.2-.9-1.1z'/>", "#4A6CA8"]], d: [["M12 13.2v5.8", "#1E3358", 1.2], ["M12 14.6h.01", "#E8C46A", 2.2], ["M12 17.4h.01", "#E8C46A", 2.2], ["M14.3 16.2h2.2", "#1E3358", 1.3], ["M7.6 9.4h1.6", "#1E3358", 1.2]] },
  shoe: { c: "#8A5A2E", b: ["<path d='M2.5 9.5v7.5h19v-1.5c0-1.6-1.2-2.6-3-3l-5-1.2L10.5 8z'/>"], d: ["M2.5 14.5h19", "M9 11l1-1", "M11 12l1-1"] },
  sneaker: { c: "#4F8DF5", b: ["<path d='M2.5 15V9.8L5 9l2.5 1.6L10 8.5l3.8 3 4.4 1c2 .5 3.3 1.5 3.3 3V15z'/>", ["<path d='M2.5 15h19v1.3a1.2 1.2 0 0 1-1.2 1.2H3.7a1.2 1.2 0 0 1-1.2-1.2z'/>", "#EEF1F6"]], d: [["M9.2 11.6l1.3-1.2", "#ffffff"], ["M11.4 12.8l1.3-1.2", "#ffffff"]] },
  loafer: { c: "#B5763E", b: ["<path d='M2.5 13.2c0-2 1.6-3.4 4-3.4 3 0 5 1.6 8 2.1l4.4.8c1.6.3 2.6 1.3 2.6 2.7V17h-19z'/>", ["<rect x='2.5' y='16.2' width='19' height='2' rx='.8'/>", "#5A3A1E"]], d: ["M9 11.5c1.5 1 4 1.3 5.5.5"] },
  boot: { c: "#8A5A2E", b: ["<path d='M6 3h6.5v9l5.5 2c2 .7 3.5 1.8 3.5 3.8V18h-17v-1L6 12z'/>", ["<rect x='4.5' y='17.5' width='17' height='3' rx='.9'/>", "#4A2E16"]], d: ["M8.3 6h3", "M8.3 8.5h3", "M8.3 11h3"] },
  sandal: { c: "#F08A4B", b: ["<rect x='2.5' y='14' width='19' height='4.2' rx='2.1'/>"], d: [["M7 15c1-3.2 3-5 5-5s4 1.8 5 5", "#C2683A", 2.2]] },
  heels: { c: "#D9304F", b: ["<path d='M2.5 13.2c0-1.5 1.4-2.2 2.7-1.4l5.8 3.4c2 1.1 4 .6 5.4-1.3l2.4-3.2c1-1.3 2.7-.7 2.7 1V20h-2.2v-5.2l-2.6 2.3c-2.2 1.8-4.8 2-7.4.9L2.5 15z'/>"] },
  ballet: { c: "#F29BB5", b: ["<path d='M2.5 14.5c0-2.2 2-3.6 4.6-3.6h7.2c3 0 6.7 1.6 6.7 4.6v1h-18.5z'/>"], d: ["M9.8 11.2l1.6 1.2 1.6-1.2", "M11.4 12.4v1.6"] },
  tie: { c: "#C0392B", b: ["<path d='M10 3h4l-1 3 2.5 11L12 21l-3.5-4L11 6z'/>"], d: ["M11 6h2"] },
  socks: { c: "#E8A13A", b: ["<path d='M9 3h6v9.5l3.5 3.5a2.8 2.8 0 0 1-4 4l-5-5.3A2 2 0 0 1 9 13.2z'/>"], d: ["M9 6h6"] },
  bag: { c: "#C2683A", b: ["<path d='M5 9h14l-1 11.5H6z'/>"], d: ["M8.5 9V7a3.5 3.5 0 0 1 7 0v2", "M9.5 13h5"] },
  belt: { c: "#9A6A3E", b: ["<rect x='2.5' y='9' width='19' height='6' rx='1.5'/>", ["<rect x='7.5' y='8' width='5' height='8' rx='1'/>", "#E0B04A"]], d: [["M12.5 12h-3", "#8A6420"], "M16 12h.01", "M18.5 12h.01"] },
  snow: { c: "#4AA8E0", b: ["<circle cx='12' cy='12' r='2.4'/>"], d: ["M12 2.5v19", "M3.8 7.2l16.4 9.6", "M3.8 16.8l16.4-9.6", "M9.5 4l2.5 2 2.5-2", "M9.5 20l2.5-2 2.5 2"].map((p) => [p, "#4AA8E0", 1.9]) },
  leaf: { c: "#D9792B", b: ["<path d='M5 19C5 10 10 4.5 20 4c-.5 10-6 15-15 15z'/>"], d: ["M5 19 14 10"] },
  umbrella: { c: "#F0B32A", b: ["<path d='M3 11a9 9 0 0 1 18 0z'/>"], d: [["M12 11v9.5", "#8A6420", 1.8], ["M8 20.5h8", "#C2683A", 1.8], "M7.5 11c0-3 2-6.5 4.5-9", "M16.5 11c0-3-2-6.5-4.5-9"] },
  bulb: { c: "#F5C542", b: ["<path d='M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.6.5 1 1.2 1 2v.9h5.6v-.9c0-.8.4-1.5 1-2A6.5 6.5 0 0 0 12 2.5z'/>", ["<rect x='9.2' y='17.6' width='5.6' height='3.8' rx='1.1'/>", "#9AA3B2"]], d: ["M10.5 11.5 12 13l1.5-1.5"] },
  palette: { c: "#E9C79A", b: ["<path d='M12 3a9 9 0 0 0 0 18c1.4 0 2-1 1.5-2.2-.6-1.4.3-2.8 1.8-2.8H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10z'/>", ["<circle cx='7.5' cy='11' r='1.7'/>", "#EF4F6B"], ["<circle cx='10.3' cy='7' r='1.7'/>", "#F5B83A"], ["<circle cx='14.8' cy='7' r='1.7'/>", "#38A3F5"], ["<circle cx='17.4' cy='11' r='1.7'/>", "#4FBF7A"]] },
  lock: { c: "#F5B83A", b: ["<rect x='4.5' y='10' width='15' height='11' rx='2.5'/>"], d: [["M8 10V7.5a4 4 0 0 1 8 0V10", "#8A94A6", 2.2], ["M12 14.2v2.6", "#8A6420", 2]] },
  person: { c: "#7C6CF0", b: ["<circle cx='12' cy='5.2' r='2.8'/>", "<path d='M8.5 9.6h7A1.5 1.5 0 0 1 17 11.1v4.6h-2v5.8H9v-5.8H7v-4.6a1.5 1.5 0 0 1 1.5-1.5z'/>"] },
  ruler: { c: "#F5B83A", b: ["<rect x='2' y='8' width='20' height='8' rx='1.6'/>"], d: ["M6 8v3", "M10 8v4", "M14 8v3", "M18 8v4"] },
  basket: { c: "#C98D58", b: ["<path d='M3 10h18l-2 10.5H5z'/>"], d: ["M7 10l3-6", "M17 10l-3-6", "M3.8 14.5h16.4", "M9 10.5l.8 10", "M15 10.5l-.8 10"] },
  phone: { c: "#5B8DEF", b: ["<rect x='6.5' y='2.5' width='11' height='19' rx='2.5'/>", ["<rect x='8' y='5' width='8' height='11' rx='1'/>", "#DCE9FF"]], d: [["M10.5 18.6h3", "#ffffff"]] },
  pencil: { c: "#F5B83A", b: ["<path d='M15.5 3.5l5 5L9 20l-5.5 1 1-5.5z'/>"], d: ["M4.5 15.5l4 4", "M14 5l5 5"] },
  dice: { c: "#EF4F6B", b: ["<rect x='3.5' y='3.5' width='17' height='17' rx='4'/>"], d: ["M8 8h.01", "M16 8h.01", "M12 12h.01", "M8 16h.01", "M16 16h.01"].map((p) => [p, "#ffffff", 2.8]) },
  sliders: { c: "#7C6CF0", b: ["<rect x='3' y='3' width='18' height='18' rx='4'/>"], d: [["M8.5 7v10", "#ffffff", 1.6], ["M15.5 7v10", "#ffffff", 1.6], ["M8.5 10h.01", "#ffffff", 4.2], ["M15.5 14h.01", "#ffffff", 4.2]] },
  rainbow: { c: "#EF4F6B", b: [], d: [["M2.8 18.5a9.2 9.2 0 0 1 18.4 0", "#EF4F6B", 2.6], ["M5.9 18.5a6.1 6.1 0 0 1 12.2 0", "#F5B83A", 2.6], ["M9 18.5a3 3 0 0 1 6 0", "#38A3F5", 2.6]] },
  yinyang: { c: "#2F3440", dark: "#5A6273", b: ["<circle cx='12' cy='12' r='9'/>", ["<path d='M12 3a9 9 0 0 1 0 18 4.5 4.5 0 0 1 0-9 4.5 4.5 0 0 0 0-9z'/>", "#F4F6FA"]], d: [["M12 7.5h.01", "#F4F6FA", 2.6], ["M12 16.5h.01", "#2F3440", 2.6]] },
  flame: { c: "#F0643A", b: ["<path d='M12 2.5c1 3.5 6.5 6 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3 1.5-4.5 2.5-5.5.3 2 1.2 3 2.3 3.3C10 9 10 5.5 12 2.5z'/>", ["<path d='M12 20.5a3 3 0 0 1-3-3c0-2 1.5-3 3-5 1.5 2 3 3 3 5a3 3 0 0 1-3 3z'/>", "#F5C542"]] },
  candy: { c: "#EC4899", b: ["<circle cx='12' cy='12' r='4.6'/>", "<path d='M7.6 12 3 8.5v7z'/>", "<path d='M16.4 12 21 8.5v7z'/>"], d: [["M10 10.6c1.5-.6 3 .4 4 1.6", "#ffffff", 1.4]] },
  cloudSun: { c: "#DCE3EE", dark: "#B8C2D3", b: [["<circle cx='15' cy='8' r='4.2'/>", "#F5B83A"], CLOUD] },
  cloud: { c: "#C3CCDA", b: [CLOUD] },
  fog: { c: "#9AA3B2", b: [], d: ["M4 7h16", "M3 11h18", "M5 15h14", "M7 19h10"].map((p) => [p, "#9AA3B2", 2.4]) },
  rain: { c: "#9AB0C9", b: ["<path d='M6.5 15.5a4 4 0 0 1-.6-8 5.6 5.6 0 0 1 10.8 1.4 3.4 3.4 0 0 1 .8 6.6z'/>"], d: ["M8 18.5l-1 2.5", "M12 18.5l-1 2.5", "M16 18.5l-1 2.5"].map((p) => [p, "#3F8FE0", 2]) },
  storm: { c: "#7D8CA3", b: ["<path d='M6.5 15.5a4 4 0 0 1-.6-8 5.6 5.6 0 0 1 10.8 1.4 3.4 3.4 0 0 1 .8 6.6z'/>", ["<path d='M12.8 13.5 9.8 18h2.6l-1 4 3.8-5.3h-2.6l1.3-3.2z'/>", "#F5B83A"]] },
  ring: { c: "#E0B04A", b: [["<path d='M9 4.5h6l1.5 2.5L12 10 7.5 7z'/>", "#8FD3F5"]], d: [["M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12z", "#E0B04A", 2.4]] },
  timer: { c: "#E9EEF5", dc: "#4B5563", b: ["<circle cx='12' cy='13.5' r='7.5'/>", ["<rect x='10' y='2.5' width='4' height='2.6' rx='1'/>", "#9AA3B2"]], d: ["M12 13.5V9.5", "M12 13.5l2.5 1.5", ["M18.2 6.8l1.2-1.2", "#9AA3B2", 1.8]] },
  play: { c: "#EF4F6B", b: ["<circle cx='12' cy='12' r='9.5'/>", ["<path d='M10 8.2v7.6a.6.6 0 0 0 .9.5l6-3.8a.6.6 0 0 0 0-1l-6-3.8a.6.6 0 0 0-.9.5z'/>", "#ffffff"]] },
  noHat: { c: "#B8C0CC", dark: "#8A94A6", b: ["<path d='M3.5 15c0-5 3.8-8.5 8.5-8.5s8.5 3.5 8.5 8.5z'/>", "<path d='M12 15h9.5a1.8 1.8 0 0 1 0 3.2H12z'/>"], d: [["M4 4l16 16", "#EF4F6B", 2.4]] },
  tap: { c: "#F5B083", b: ["<path d='M9 11V4.5a1.5 1.5 0 0 1 3 0V10l5 1.2c1.5.4 2.5 1.6 2.3 3.2l-.6 4.3A3 3 0 0 1 15.7 21.5H11a3 3 0 0 1-2.4-1.2L5 15.5c-.8-1.1.4-2.6 1.6-2z'/>"] },
};

// emoji → icona (senza il selettore di variante FE0F)
const EMOJI = {
  "🗄": "wardrobe", "🏠": "home", "❤": "heart", "🤍": "heartWhite", "👤": "account", "⚡": "bolt", "🪄": "wand", "✨": "sparkles",
  "♂": "male", "♀": "female", "☀": "sun", "🔆": "sunBright", "🌙": "moon", "🌅": "sunset", "🎩": "tie", "💼": "briefcase",
  "🧢": "cap", "👕": "tshirt", "👔": "shirt", "👖": "pants", "👗": "dress", "🧥": "jacket", "👞": "shoe", "👟": "sneaker",
  "🥿": "loafer", "🥾": "boot", "🩴": "sandal", "👠": "heels", "🩰": "ballet", "🧦": "socks", "👜": "bag", "🪢": "belt",
  "❄": "snow", "🍂": "leaf", "🏖": "umbrella", "💡": "bulb", "🎨": "palette", "🔒": "lock", "🧍": "person", "📏": "ruler",
  "🧺": "basket", "📱": "phone", "✏": "pencil", "🎲": "dice", "🎚": "sliders", "🌈": "rainbow", "☯": "yinyang", "🔥": "flame",
  "🍬": "candy", "⛅": "cloudSun", "☁": "cloud", "🌫": "fog", "🌧": "rain", "⛈": "storm", "👆": "tap", "💍": "ring", "⏱": "timer", "▶": "play",
};
const keyOf = (e) => (typeof e === "string" ? (I[e] ? e : EMOJI[e.replace(/\uFE0F/g, "").trim()]) : null);
export const hasIco = (e) => !!keyOf(e);

const cache = new Map();
let seq = 0;
function svgOf(k, dark) {
  const ck = k + (dark ? ":d" : "");
  if (cache.has(ck)) return cache.get(ck);
  const ic = I[k];
  const col = (dark && ic.dark) || ic.c;
  const id = `hfi${++seq}`;
  const grads = {};
  const grad = (c) => {
    if (!grads[c]) grads[c] = `<radialGradient id='${id}g${Object.keys(grads).length}' cx='.35' cy='.3' r='.85'><stop offset='0' stop-color='${shade(c, 1.55)}'/><stop offset='.5' stop-color='${c}'/><stop offset='1' stop-color='${shade(c, 0.7)}'/></radialGradient>`;
    return grads[c].match(/id='([^']+)'/)[1];
  };
  const body = (ic.b || []).map((x) => {
    const [el, c] = Array.isArray(x) ? x : [x, col];
    return el.replace("/>", ` fill='url(#${grad(c)})'/>`);
  }).join("");
  const dc = ic.dc || shade(col, 0.55);
  const det = (ic.d || []).map((x) => {
    const [p, c, w] = Array.isArray(x) ? x : [x];
    return `<path d='${p}' fill='none' stroke='${c || dc}' stroke-width='${w || 1.5}' stroke-linecap='round' stroke-linejoin='round'/>`;
  }).join("");
  const shadow = `<filter id='${id}s' x='-40%' y='-40%' width='180%' height='190%'><feDropShadow dx='0' dy='1.4' stdDeviation='1.1' flood-color='${shade(col, 0.35)}' flood-opacity='${dark ? 0.6 : 0.4}'/></filter>`;
  const s = `<svg viewBox='0 0 24 24' width='100%' height='100%' xmlns='http://www.w3.org/2000/svg'><defs>${Object.values(grads).join("")}${shadow}</defs><g filter='url(#${id}s)'>${body}${det}</g></svg>`;
  cache.set(ck, s);
  return s;
}

/** Icona clay: e = emoji (o nome dell'icona). size di default 1.15em, così segue il testo come un'emoji */
export function Ico({ e, size = "1.4em", className = "", title, onDark = false }) {
  const k = keyOf(e);
  const dark = useDarkTheme() || onDark;
  if (!k) return e ?? null;
  return (
    <span role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}
      className={`inline-block align-[-0.2em] shrink-0 ${className}`} style={{ width: size, height: size, lineHeight: 0 }}
      dangerouslySetInnerHTML={{ __html: svgOf(k, dark) }} />
  );
}

/** Se x è un'emoji con disegno restituisce l'icona, altrimenti x com'è (testo o disegno) */
export const BIG = "1.75em";
export const icoNode = (x, props) => (typeof x === "string" && !isValidElement(x) && keyOf(x) ? <Ico e={x} size={BIG} {...props} /> : x);

const RE = /(\p{Extended_Pictographic}\uFE0F?)/u;
/** Testo con emoji dentro: ogni emoji con disegno diventa un'icona */
export function EmoText({ children }) {
  if (typeof children !== "string") return children ?? null;
  const parts = children.split(new RegExp(RE.source, "gu"));
  if (parts.length === 1) return children;
  return parts.map((p, i) => (i % 2 ? <Ico key={i} e={p} /> : p));
}
