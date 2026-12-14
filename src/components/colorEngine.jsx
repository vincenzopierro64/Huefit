// ========================
// COLOR MATCHING ENGINE
// Regole rigide della moda per abbinamento colori
// ========================

export const ALL_COLORS = {
  // ── Neutri chiari ──
  bianco:       { hex: "#FFFFFF", label: "Bianco",       category: "neutral_light" },
  avorio:       { hex: "#FFFFF0", label: "Avorio",       category: "neutral_light" },
  panna:        { hex: "#FFF8E7", label: "Panna",        category: "neutral_light" },
  beige:        { hex: "#D4B896", label: "Beige",        category: "neutral_light" },
  crema:        { hex: "#FFFDD0", label: "Crema",        category: "neutral_light" },
  sabbia:       { hex: "#E8D5B7", label: "Sabbia",       category: "neutral_light" },
  champagne:    { hex: "#F7E7CE", label: "Champagne",    category: "neutral_light" },

  // ── Neutri scuri ──
  nero:         { hex: "#1A1A1A", label: "Nero",         category: "neutral_dark" },
  grigio_scuro: { hex: "#4A4A4A", label: "Grigio Scuro", category: "neutral_dark" },
  antracite:    { hex: "#383838", label: "Antracite",    category: "neutral_dark" },
  carbone:      { hex: "#2C2C2C", label: "Carbone",      category: "neutral_dark" },

  // ── Neutri medi ──
  grigio:       { hex: "#8C8C8C", label: "Grigio",       category: "neutral_mid" },
  grigio_chiaro:{ hex: "#C0C0C0", label: "Grigio Chiaro",category: "neutral_mid" },
  tortora:      { hex: "#B0A090", label: "Tortora",      category: "neutral_mid" },
  perla:        { hex: "#D5CFC7", label: "Perla",        category: "neutral_mid" },
  talpa:        { hex: "#7A7068", label: "Talpa",        category: "neutral_mid" },

  // ── Blu ──
  blu_navy:     { hex: "#1B2A4A", label: "Blu Navy",     category: "blue" },
  blu:          { hex: "#2C5AA0", label: "Blu",          category: "blue" },
  azzurro:      { hex: "#6BA3D6", label: "Azzurro",      category: "blue" },
  celeste:      { hex: "#87CEEB", label: "Celeste",      category: "blue" },
  blu_chiaro:   { hex: "#A4C8E1", label: "Blu Chiaro",   category: "blue" },
  jeans:        { hex: "#3B5C8A", label: "Jeans",        category: "blue" },
  indaco:       { hex: "#3949AB", label: "Indaco",       category: "blue" },
  cobalto:      { hex: "#0047AB", label: "Cobalto",      category: "blue" },
  turchese:     { hex: "#00897B", label: "Turchese",     category: "blue" },
  acquamarina:  { hex: "#4DB6AC", label: "Acquamarina",  category: "blue" },

  // ── Marrone ──
  marrone_scuro:{ hex: "#3E2723", label: "Marrone Scuro",category: "brown" },
  marrone:      { hex: "#6D4C41", label: "Marrone",      category: "brown" },
  cammello:     { hex: "#C19A6B", label: "Cammello",     category: "brown" },
  cuoio:        { hex: "#A0522D", label: "Cuoio",        category: "brown" },
  cognac:       { hex: "#9A4E1C", label: "Cognac",       category: "brown" },
  tabacco:      { hex: "#71503A", label: "Tabacco",      category: "brown" },
  cioccolato:   { hex: "#4E2813", label: "Cioccolato",   category: "brown" },
  corda:        { hex: "#C4A26A", label: "Corda",        category: "brown" },

  // ── Verde ──
  verde_scuro:  { hex: "#1B5E20", label: "Verde Scuro",  category: "green" },
  verde_bosco:  { hex: "#2E7D32", label: "Verde Bosco",  category: "green" },
  verde_oliva:  { hex: "#6B8E23", label: "Verde Oliva",  category: "green" },
  verde_salvia: { hex: "#8AA17D", label: "Verde Salvia", category: "green" },
  verde_militare:{ hex: "#4B5320", label: "Verde Militare",category: "green" },
  verde_petrolio:{ hex: "#2A6B6B", label: "Verde Petrolio",category: "green" },
  verde_menta:  { hex: "#A8D5BA", label: "Verde Menta",  category: "green" },
  verde_lime:   { hex: "#9BC400", label: "Verde Lime",   category: "green" },
  verde_smeraldo:{ hex: "#009473", label: "Verde Smeraldo",category: "green" },

  // ── Rosso ──
  rosso:        { hex: "#C62828", label: "Rosso",        category: "red" },
  bordeaux:     { hex: "#722F37", label: "Bordeaux",     category: "red" },
  borgogna:     { hex: "#800020", label: "Borgogna",     category: "red" },
  mattone:      { hex: "#A0442C", label: "Mattone",      category: "red" },
  carminio:     { hex: "#B22222", label: "Carminio",     category: "red" },
  corallo:      { hex: "#E8735A", label: "Corallo",      category: "red" },

  // ── Rosa ──
  rosa_cipria:  { hex: "#E8B4B8", label: "Rosa Cipria",  category: "pink" },
  rosa_antico:  { hex: "#C48A8A", label: "Rosa Antico",  category: "pink" },
  rosa:         { hex: "#E91E8C", label: "Rosa",         category: "pink" },
  rosa_pastello:{ hex: "#F4C2C2", label: "Rosa Pastello",category: "pink" },
  ciclamino:    { hex: "#D4437C", label: "Ciclamino",    category: "pink" },
  salmone:      { hex: "#FA8072", label: "Salmone",      category: "pink" },

  // ── Viola ──
  viola:        { hex: "#6A1B9A", label: "Viola",        category: "purple" },
  melanzana:    { hex: "#4A1A5E", label: "Melanzana",    category: "purple" },
  lavanda:      { hex: "#B39DDB", label: "Lavanda",      category: "purple" },
  prugna:       { hex: "#5E2750", label: "Prugna",       category: "purple" },
  lilla:        { hex: "#C3A0D8", label: "Lilla",        category: "purple" },
  ametista:     { hex: "#9C27B0", label: "Ametista",     category: "purple" },

  // ── Warm (giallo/arancio) ──
  senape:       { hex: "#C8A951", label: "Senape",       category: "warm" },
  ocra:         { hex: "#CC7722", label: "Ocra",         category: "warm" },
  arancione:    { hex: "#E65100", label: "Arancione",    category: "warm" },
  giallo_oro:   { hex: "#D4A017", label: "Giallo Oro",   category: "warm" },
  giallo_pastello:{ hex: "#F9E4A0", label: "Giallo Pastello", category: "warm" },
  miele:        { hex: "#E8A030", label: "Miele",        category: "warm" },

  // ── Earth ──
  ruggine:      { hex: "#A45A2A", label: "Ruggine",      category: "earth" },
  terracotta:   { hex: "#C2614A", label: "Terracotta",   category: "earth" },
  cannella:     { hex: "#C47A3A", label: "Cannella",   category: "earth" },
  sabbia_scura: { hex: "#B5956A", label: "Sabbia Scura", category: "earth" },

  // ── Collant (donna) ──
  nudo:         { hex: "#E8C4A0", label: "Nudo",        category: "neutral_light" },
  nero_velato:  { hex: "#2A2A2A", label: "Nero Velato", category: "neutral_dark" },
  fumo:         { hex: "#9A9A95", label: "Fumo",        category: "neutral_mid" },

  // ── Gioielli / Metalli ──
  oro:          { hex: "#D4AF37", label: "Oro",        category: "metal" },
  argento:      { hex: "#C0C0C0", label: "Argento",    category: "metal" },
  oro_rosa:     { hex: "#E8B4A8", label: "Oro Rosa",   category: "metal" },
  perle:        { hex: "#F5EFE6", label: "Perle",      category: "neutral_light" },

  // ── Dress palette extras (donna) ──
  cipria:       { hex: "#F5E1DA", label: "Cipria",      category: "neutral_light" },
  pesca:        { hex: "#F6C9A0", label: "Pesca",       category: "warm" },
  azzurro_polvere:{ hex: "#A8B8C8", label: "Azzurro Polvere", category: "blue" },
  blu_notte:    { hex: "#0B1C3C", label: "Blu Notte",   category: "blue" },
  };


// ========================
// PULIZIA LISTE
// Colori riservati a collant/gioielli/vestiti e quasi-doppioni da non proporre per i capi
// ========================
const NON_GARMENT = new Set(["nudo", "nero_velato", "fumo", "oro", "argento", "oro_rosa", "perle"]);
const DRESS_ONLY = new Set(["cipria", "pesca", "azzurro_polvere"]);
const NEAR_DUPLICATES = new Set(["borgogna", "sabbia_scura", "carbone", "blu_chiaro", "corda"]);
export function cleanGarmentColors(list) {
  return [...new Set(list)].filter(c => ALL_COLORS[c] && !NON_GARMENT.has(c) && !DRESS_ONLY.has(c) && !NEAR_DUPLICATES.has(c));
}
function cleanDuplicates(list) {
  return [...new Set(list)].filter(c => ALL_COLORS[c] && !NEAR_DUPLICATES.has(c));
}

// ========================
// FASCE ORARIE
// Regole moda: certi colori sono più appropriati di giorno, di sera, o entrambi
// ========================

// Colori appropriati DI GIORNO (chiari, vivaci, naturali)
const DAYTIME_COLORS = new Set([
  "bianco", "avorio", "panna", "beige", "crema", "sabbia", "champagne",
  "celeste", "azzurro", "blu_chiaro", "blu", "turchese", "acquamarina",
  "verde_salvia", "verde_oliva", "verde_bosco", "verde_menta", "verde_lime", "verde_smeraldo",
  "rosa_cipria", "rosa_antico", "rosa_pastello", "salmone", "lavanda", "lilla",
  "senape", "ocra", "giallo_oro", "giallo_pastello", "miele",
  "cammello", "tabacco", "marrone", "cuoio", "corda",
  "tortora", "grigio_chiaro", "grigio", "perla",
  "jeans", "verde_petrolio", "corallo",
  // classici validi anche di giorno (pantaloni navy, scarpe marroni, verde militare casual)
  "blu_navy", "marrone_scuro", "cioccolato", "verde_militare",
]);

// Colori appropriati DI SERA (scuri, intensi, sofisticati)
const EVENING_COLORS = new Set([
  "nero", "grigio_scuro", "antracite", "carbone",
  "blu_navy", "blu_notte", "blu", "jeans", "indaco", "cobalto",
  "bordeaux", "borgogna", "rosso", "carminio",
  "viola", "melanzana", "prugna", "ametista",
  "marrone_scuro", "cioccolato", "verde_scuro", "verde_militare", "verde_petrolio", "verde_smeraldo",
  "ruggine", "terracotta", "cannella",
  "ciclamino", "rosa",
]);

// Colori adatti ENTRAMBI (giorno e sera) — neutri e polivalenti
// Tutto ciò che non è esclusivamente giorno o esclusivamente sera
export function isColorAllowedForTimeSlot(colorKey, timeSlot) {
  if (!timeSlot || timeSlot === "misto") return true;
  const isDay = DAYTIME_COLORS.has(colorKey);
  const isEvening = EVENING_COLORS.has(colorKey);
  const isBoth = isDay && isEvening; // verde_petrolio, jeans, etc.
  const isNeutral = ALL_COLORS[colorKey]?.category?.startsWith("neutral");
  // Neutri vanno sempre bene
  if (isNeutral) return true;
  // Se entrambi, va bene sempre
  if (isBoth) return true;
  if (timeSlot === "giorno") return isDay;
  if (timeSlot === "sera") return isEvening;
  return true;
}

export function filterByTimeSlot(colorKeys, timeSlot) {
  if (!timeSlot || timeSlot === "misto") return colorKeys;
  return colorKeys.filter(k => isColorAllowedForTimeSlot(k, timeSlot));
}

// ========================
// CRAVATTE — colori per occasione
// ========================

export const TIE_COLORS_FORMAL = [
  "nero", "grigio_scuro", "blu_navy", "antracite", "grigio",
  "bordeaux", "borgogna", "blu", "rosso", "verde_scuro",
  "marrone_scuro", "viola", "melanzana", "indaco", "cobalto",
  "carminio", "prugna", "ametista",
  "blu_notte", "verde_smeraldo", "verde_petrolio",
];

export const TIE_COLORS_SEMIFORMAL = [
  "blu_navy", "blu", "grigio_scuro", "nero", "bordeaux",
  "verde_scuro", "verde_petrolio", "cammello", "senape",
  "rosa_antico", "lavanda", "marrone_scuro", "indaco",
  "turchese", "lilla", "prugna", "verde_smeraldo", "giallo_oro",
  "rosso", "verde_oliva", "ruggine", "celeste", "rosa_cipria", "blu_notte", "arancione", "corallo",
];

export function getTieColors(occasion) {
  if (occasion === "formale") return TIE_COLORS_FORMAL.filter(c => ALL_COLORS[c]);
  return TIE_COLORS_SEMIFORMAL.filter(c => ALL_COLORS[c]);
}

// Colori cravatta compatibili con un top dato
export function getCompatibleTieColors(occasion, topColor) {
  const allTies = getTieColors(occasion);
  if (!topColor) return allTies;
  const topCat = ALL_COLORS[topColor]?.category;
  return allTies.filter(tc => {
    const tieCat = ALL_COLORS[tc]?.category;
    // Cravatta neutra va sempre bene
    if (tieCat?.startsWith("neutral")) return true;
    // Top bianco/chiaro: qualsiasi cravatta
    if (topCat === "neutral_light") return true;
    // Top colorato: cravatta della stessa famiglia o neutro scuro
    if (tieCat === topCat) return true;
    // Top blu: cravatta blu, scura o rossa
    if (topCat === "blue" && (tieCat === "blue" || tieCat === "red" || tieCat === "neutral_dark")) return true;
    return false;
  });
}

// ========================
// COLORI DISPONIBILI PER OCCASIONE
// ========================

const FORMAL_TOP_COLORS = [
  "bianco", "avorio", "celeste", "azzurro", "blu_chiaro",
  "rosa_cipria", "lavanda", "grigio_chiaro", "panna", "crema",
  "sabbia", "champagne", "perla", "lilla", "blu_chiaro",
  // nuovi, sempre classici per camicie formali
  "rosa_pastello", "tortora", "blu", "grigio",
];

const FORMAL_PANTS_COLORS = [
  "nero", "grigio_scuro", "antracite", "blu_navy", "grigio",
  "grigio_chiaro", "beige", "carbone", "blu_notte",
];

const SEMIFORMAL_TOP_COLORS = [
  "bianco", "celeste", "azzurro", "blu_chiaro", "rosa_cipria",
  "lavanda", "beige", "grigio_chiaro", "panna", "verde_salvia",
  "blu", "bordeaux", "rosa_antico", "tortora", "verde_petrolio",
  "sabbia", "perla", "lilla", "turchese", "acquamarina",
  "rosa_pastello", "giallo_pastello", "verde_menta", "salmone",
  // tonalità scure adatte anche alla sera
  "blu_navy", "nero", "grigio_scuro", "antracite", "verde_scuro", "prugna",
];

const SEMIFORMAL_PANTS_COLORS = [
  "nero", "grigio_scuro", "antracite", "blu_navy", "grigio",
  "grigio_chiaro", "beige", "marrone_scuro", "marrone", "cammello",
  "verde_oliva", "bordeaux", "verde_petrolio", "tabacco", "talpa",
  "blu", "indaco",
  "blu_notte", "sabbia", "tortora", "verde_scuro", "cioccolato",
];

const CASUAL_TOP_COLORS = [
  "bianco", "nero", "grigio", "grigio_chiaro", "celeste", "azzurro",
  "blu", "blu_navy", "jeans", "rosso", "bordeaux", "borgogna", "verde_scuro",
  "verde_bosco", "verde_oliva", "verde_salvia", "verde_militare", "verde_petrolio",
  "senape", "ocra", "arancione", "viola", "melanzana", "lavanda",
  "rosa_cipria", "rosa_antico", "beige", "cammello", "marrone", "marrone_scuro",
  "mattone", "terracotta", "ruggine", "prugna", "tortora", "panna",
  // nuovi
  "indaco", "cobalto", "turchese", "acquamarina", "verde_menta", "verde_lime",
  "verde_smeraldo", "corallo", "carminio", "rosa", "rosa_pastello", "ciclamino",
  "salmone", "lilla", "ametista", "giallo_oro", "giallo_pastello", "miele",
  "cannella", "sabbia_scura", "cioccolato", "corda", "sabbia", "champagne",
  "perla", "talpa", "carbone",
];

const CASUAL_PANTS_COLORS = [
  "nero", "grigio_scuro", "grigio", "grigio_chiaro", "blu_navy",
  "blu", "jeans", "beige", "marrone_scuro", "marrone", "cammello", "cognac",
  "verde_oliva", "verde_militare", "bordeaux", "senape", "bianco",
  "avorio", "tortora", "antracite", "tabacco", "ocra", "verde_petrolio",
  "verde_salvia", "panna", "blu_notte", "verde_bosco", "rosa_antico", "celeste",
  // nuovi
  "indaco", "turchese", "verde_smeraldo", "terracotta", "ruggine",
  "prugna", "mattone", "borgogna", "carbone", "talpa", "cioccolato",
  "cannella", "sabbia", "corda", "perla",
];

export function getTopColors(occasion) {
  if (occasion === "formale") return cleanGarmentColors(FORMAL_TOP_COLORS);
  if (occasion === "semiformale") return cleanGarmentColors(SEMIFORMAL_TOP_COLORS);
  return cleanGarmentColors(CASUAL_TOP_COLORS);
}

export function getPantsColors(occasion) {
  if (occasion === "formale") return cleanGarmentColors(FORMAL_PANTS_COLORS);
  if (occasion === "semiformale") return cleanGarmentColors(SEMIFORMAL_PANTS_COLORS);
  return cleanGarmentColors(CASUAL_PANTS_COLORS);
}

// ========================
// REGOLE ABBINAMENTO: TOP → PANTALONI
// ========================

const TOP_TO_PANTS = {
  bianco: ["nero", "grigio_scuro", "antracite", "blu_navy", "grigio", "beige", "marrone_scuro", "marrone", "cammello", "bordeaux", "verde_oliva", "verde_militare", "blu", "senape", "grigio_chiaro", "verde_petrolio"],
  avorio: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "marrone", "cammello", "beige", "grigio", "bordeaux", "verde_oliva"],
  panna: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "marrone", "grigio", "cammello", "beige", "bordeaux"],
  crema: ["nero", "grigio_scuro", "blu_navy", "marrone", "marrone_scuro", "grigio", "bordeaux"],
  beige: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "marrone", "grigio", "bianco", "bordeaux", "verde_oliva", "antracite", "verde_petrolio"],
  nero: ["nero", "grigio_scuro", "grigio", "grigio_chiaro", "beige", "cammello", "blu_navy", "bordeaux", "bianco", "avorio"],
  grigio_scuro: ["nero", "grigio_chiaro", "beige", "blu_navy", "marrone_scuro", "cammello"],
  antracite: ["grigio_chiaro", "beige", "nero", "blu_navy", "cammello"],
  grigio: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "beige", "bordeaux", "grigio_chiaro"],
  grigio_chiaro: ["nero", "grigio_scuro", "blu_navy", "grigio", "antracite", "marrone_scuro", "beige", "bordeaux"],
  tortora: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "marrone", "beige", "grigio", "bordeaux"],
  blu_navy: ["grigio_chiaro", "beige", "cammello", "grigio", "bianco", "avorio", "tortora"],
  blu: ["grigio_chiaro", "beige", "cammello", "grigio", "nero", "bianco", "senape", "marrone"],
  azzurro: ["nero", "grigio_scuro", "blu_navy", "grigio", "beige", "marrone_scuro", "marrone", "cammello", "bordeaux"],
  celeste: ["nero", "grigio_scuro", "blu_navy", "grigio", "beige", "marrone_scuro", "marrone", "cammello"],
  blu_chiaro: ["nero", "grigio_scuro", "blu_navy", "grigio", "beige", "marrone_scuro", "cammello"],
  jeans: ["nero", "grigio_scuro", "grigio", "beige", "bianco", "marrone_scuro", "marrone", "cammello", "verde_oliva", "verde_militare", "bordeaux", "senape", "tabacco", "verde_petrolio"],
  marrone_scuro: ["beige", "cammello", "grigio_chiaro", "avorio", "bianco", "grigio", "tortora"],
  marrone: ["beige", "cammello", "grigio_chiaro", "bianco", "avorio", "grigio"],
  cammello: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "grigio", "bordeaux", "bianco"],
  cuoio: ["nero", "blu_navy", "beige", "grigio_scuro", "grigio"],
  cognac: ["nero", "blu_navy", "beige", "grigio_scuro", "grigio"],
  tabacco: ["beige", "cammello", "grigio_chiaro", "nero", "blu_navy"],
  verde_scuro: ["beige", "cammello", "grigio_chiaro", "nero", "grigio", "marrone"],
  verde_bosco: ["beige", "cammello", "grigio_chiaro", "nero", "grigio", "marrone"],
  verde_oliva: ["beige", "cammello", "grigio_chiaro", "nero", "marrone_scuro", "marrone", "grigio", "blu_navy"],
  verde_salvia: ["beige", "grigio_chiaro", "nero", "blu_navy", "grigio", "marrone", "cammello"],
  verde_militare: ["beige", "cammello", "nero", "marrone_scuro", "grigio", "tabacco"],
  verde_petrolio: ["nero", "grigio_scuro", "blu_navy", "beige", "cammello", "grigio", "marrone_scuro", "tabacco"],
  rosso: ["nero", "grigio_scuro", "blu_navy", "grigio", "antracite", "bianco"],
  bordeaux: ["nero", "grigio_scuro", "grigio", "beige", "cammello", "blu_navy", "grigio_chiaro"],
  borgogna: ["nero", "grigio_scuro", "grigio", "beige", "cammello", "blu_navy"],
  mattone: ["nero", "grigio_scuro", "blu_navy", "beige", "cammello", "grigio"],
  rosa_cipria: ["nero", "grigio_scuro", "blu_navy", "grigio", "beige", "bianco", "marrone_scuro"],
  rosa_antico: ["nero", "grigio_scuro", "blu_navy", "grigio", "beige", "marrone_scuro"],
  viola: ["nero", "grigio_scuro", "grigio", "beige"],
  melanzana: ["nero", "grigio_scuro", "grigio", "beige", "grigio_chiaro"],
  lavanda: ["nero", "grigio_scuro", "blu_navy", "grigio", "beige", "bianco"],
  prugna: ["nero", "grigio_scuro", "grigio", "beige", "cammello"],
  senape: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "grigio", "beige"],
  ocra: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "grigio", "beige"],
  arancione: ["nero", "grigio_scuro", "blu_navy", "grigio", "beige"],
  ruggine: ["nero", "grigio_scuro", "blu_navy", "beige", "cammello", "grigio", "tabacco"],
  terracotta: ["nero", "grigio_scuro", "blu_navy", "beige", "cammello", "grigio", "tabacco"],
  // nuovi
  indaco: ["grigio_chiaro", "beige", "nero", "bianco", "cammello", "grigio"],
  cobalto: ["grigio_chiaro", "beige", "bianco", "nero", "cammello"],
  turchese: ["nero", "grigio_scuro", "blu_navy", "beige", "bianco", "grigio_chiaro"],
  acquamarina: ["nero", "grigio_scuro", "blu_navy", "beige", "bianco", "cammello"],
  cioccolato: ["beige", "cammello", "grigio_chiaro", "bianco", "avorio", "crema"],
  corda: ["nero", "blu_navy", "grigio_scuro", "marrone_scuro", "beige", "grigio"],
  sabbia: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "grigio", "bordeaux"],
  champagne: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "bordeaux"],
  perla: ["nero", "grigio_scuro", "blu_navy", "antracite", "marrone_scuro"],
  talpa: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "bordeaux", "beige"],
  carbone: ["grigio_chiaro", "beige", "bianco", "celeste", "azzurro", "cammello"],
  verde_menta: ["nero", "grigio_scuro", "blu_navy", "beige", "bianco", "grigio_chiaro"],
  verde_lime: ["nero", "grigio_scuro", "blu_navy", "beige", "bianco"],
  verde_smeraldo: ["nero", "grigio_scuro", "beige", "cammello", "bianco"],
  carminio: ["nero", "grigio_scuro", "blu_navy", "grigio", "antracite"],
  corallo: ["nero", "grigio_scuro", "blu_navy", "beige", "bianco", "grigio"],
  rosa: ["nero", "grigio_scuro", "blu_navy", "beige", "bianco"],
  rosa_pastello: ["nero", "grigio_scuro", "blu_navy", "grigio", "beige"],
  ciclamino: ["nero", "grigio_scuro", "grigio", "blu_navy"],
  salmone: ["nero", "grigio_scuro", "blu_navy", "beige", "bianco", "grigio"],
  lilla: ["nero", "grigio_scuro", "blu_navy", "grigio", "beige"],
  ametista: ["nero", "grigio_scuro", "grigio", "beige"],
  giallo_oro: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "grigio"],
  giallo_pastello: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "grigio"],
  miele: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "beige", "grigio"],
  cannella: ["nero", "grigio_scuro", "blu_navy", "beige", "cammello", "grigio"],
  sabbia_scura: ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "beige", "grigio"],
};

// ========================
// REGOLE ABBINAMENTO: PANTALONI → TOP
// ========================

const PANTS_TO_TOP = {
  nero: ["bianco", "nero", "grigio", "grigio_chiaro", "celeste", "azzurro", "blu", "rosso", "bordeaux", "borgogna", "verde_scuro", "verde_bosco", "rosa_cipria", "rosa_antico", "lavanda", "senape", "melanzana", "viola", "cammello", "beige", "panna", "avorio", "mattone", "terracotta", "arancione", "verde_petrolio"],
  grigio_scuro: ["bianco", "celeste", "azzurro", "blu_chiaro", "rosa_cipria", "lavanda", "grigio_chiaro", "rosso", "bordeaux", "verde_salvia", "cammello", "beige", "panna", "verde_petrolio"],
  antracite: ["bianco", "celeste", "azzurro", "blu_chiaro", "rosa_cipria", "lavanda", "grigio_chiaro", "rosso", "beige", "panna"],
  blu_navy: ["bianco", "celeste", "azzurro", "blu_chiaro", "rosa_cipria", "lavanda", "grigio_chiaro", "beige", "cammello", "bordeaux", "rosso", "verde_salvia", "senape", "ocra", "tortora", "panna", "avorio", "rosa_antico", "mattone", "verde_petrolio"],
  grigio: ["bianco", "nero", "celeste", "azzurro", "blu", "blu_navy", "rosso", "bordeaux", "verde_scuro", "verde_oliva", "rosa_cipria", "lavanda", "beige", "cammello", "panna", "tortora", "verde_petrolio"],
  grigio_chiaro: ["nero", "blu_navy", "blu", "grigio_scuro", "marrone_scuro", "verde_scuro", "bordeaux", "rosso", "viola", "melanzana", "verde_bosco"],
  beige: ["bianco", "nero", "blu_navy", "blu", "celeste", "azzurro", "marrone_scuro", "marrone", "verde_scuro", "verde_bosco", "verde_oliva", "bordeaux", "borgogna", "rosso", "rosa_cipria", "rosa_antico", "senape", "ocra", "ruggine", "terracotta", "tortora", "verde_petrolio"],
  marrone_scuro: ["bianco", "celeste", "azzurro", "blu_chiaro", "beige", "crema", "panna", "avorio", "rosa_cipria", "grigio_chiaro", "cammello", "senape", "ocra"],
  marrone: ["bianco", "celeste", "azzurro", "beige", "crema", "panna", "avorio", "grigio_chiaro", "cammello", "senape", "blu", "verde_salvia"],
  cammello: ["bianco", "nero", "blu_navy", "bordeaux", "borgogna", "verde_scuro", "verde_bosco", "marrone_scuro", "grigio_scuro", "rosso", "ruggine", "prugna"],
  cognac: ["bianco", "celeste", "azzurro", "beige", "panna", "blu_navy", "nero"],
  tabacco: ["bianco", "beige", "celeste", "panna", "cammello", "grigio_chiaro"],
  verde_oliva: ["bianco", "beige", "cammello", "panna", "nero", "marrone_scuro", "grigio_chiaro", "senape", "bordeaux"],
  verde_militare: ["bianco", "beige", "cammello", "nero", "marrone_scuro", "grigio_chiaro", "senape"],
  verde_petrolio: ["bianco", "beige", "cammello", "nero", "grigio_chiaro", "avorio", "panna", "rosa_cipria", "celeste"],
  bordeaux: ["bianco", "nero", "beige", "grigio_chiaro", "panna", "cammello", "rosa_cipria"],
  senape: ["nero", "blu_navy", "grigio_scuro", "marrone_scuro", "bianco"],
  bianco: ["nero", "blu_navy", "blu", "grigio_scuro", "marrone_scuro", "bordeaux", "verde_scuro", "verde_petrolio"],
  avorio: ["nero", "blu_navy", "grigio_scuro", "marrone_scuro", "bordeaux"],
  tortora: ["bianco", "nero", "blu_navy", "grigio_scuro", "marrone_scuro", "beige", "bordeaux"],
  ocra: ["nero", "blu_navy", "bianco", "marrone_scuro", "grigio_scuro"],
  blu: ["bianco", "grigio_chiaro", "beige", "cammello", "nero", "panna", "avorio", "senape", "rosso", "bordeaux", "borgogna", "verde_scuro", "verde_bosco", "verde_oliva", "marrone_scuro", "marrone", "tortora", "mattone", "terracotta"],
  jeans: ["bianco", "nero", "grigio", "grigio_chiaro", "celeste", "azzurro", "rosso", "bordeaux", "borgogna", "verde_scuro", "verde_bosco", "verde_oliva", "verde_salvia", "verde_militare", "senape", "ocra", "arancione", "mattone", "terracotta", "ruggine", "rosa_cipria", "rosa_antico", "cammello", "beige", "panna", "tortora", "verde_petrolio"],
  // nuovi pantaloni
  indaco: ["bianco", "grigio_chiaro", "beige", "cammello", "panna", "avorio", "giallo_oro", "senape"],
  turchese: ["bianco", "nero", "grigio_chiaro", "beige", "panna", "cammello"],
  verde_smeraldo: ["bianco", "beige", "cammello", "nero", "panna", "avorio"],
  terracotta: ["bianco", "beige", "cammello", "panna", "grigio_chiaro", "nero"],
  ruggine: ["bianco", "beige", "cammello", "panna", "grigio_chiaro", "nero"],
  prugna: ["bianco", "beige", "grigio_chiaro", "cammello", "panna"],
  mattone: ["bianco", "beige", "cammello", "grigio_chiaro", "nero"],
  borgogna: ["bianco", "beige", "grigio_chiaro", "cammello", "panna"],
  carbone: ["bianco", "grigio_chiaro", "celeste", "azzurro", "beige", "panna", "cammello"],
  talpa: ["bianco", "beige", "cammello", "panna", "nero", "blu_navy"],
  cioccolato: ["beige", "cammello", "grigio_chiaro", "bianco", "avorio", "crema"],
  cannella: ["bianco", "beige", "cammello", "grigio_chiaro", "panna"],
  sabbia: ["nero", "blu_navy", "grigio_scuro", "marrone_scuro", "bordeaux"],
  corda: ["nero", "blu_navy", "grigio_scuro", "marrone_scuro"],
  perla: ["nero", "grigio_scuro", "blu_navy", "antracite"],
};

// ========================
// ACCESSORI
// ========================

function getAccessoryColors(occasion, topColor, pantsColor) {
  const pantsCat = ALL_COLORS[pantsColor]?.category || "";

  let shoes = [];
  let socks = [];
  let belt = [];
  let jacket = [];

  if (occasion === "formale") {
    if (pantsColor === "nero" || pantsColor === "grigio_scuro" || pantsColor === "antracite") {
      shoes = ["nero"]; belt = ["nero"]; socks = ["nero", "grigio_scuro"]; jacket = ["nero", "grigio_scuro", "antracite"];
    } else if (pantsColor === "blu_navy") {
      shoes = ["nero", "marrone_scuro"]; belt = ["nero", "marrone_scuro"]; socks = ["blu_navy", "nero"]; jacket = ["blu_navy", "nero", "grigio_scuro"];
    } else if (pantsColor === "grigio" || pantsColor === "grigio_chiaro") {
      shoes = ["nero", "marrone_scuro"]; belt = ["nero", "marrone_scuro"]; socks = ["grigio", "grigio_scuro", "nero"]; jacket = ["grigio_scuro", "nero", "blu_navy"];
    } else if (pantsColor === "beige") {
      shoes = ["marrone_scuro", "marrone", "cognac"]; belt = ["marrone_scuro", "marrone", "cognac"]; socks = ["beige", "marrone"]; jacket = ["blu_navy", "grigio_scuro", "nero"];
    } else {
      shoes = ["nero", "marrone_scuro"]; belt = ["nero", "marrone_scuro"]; socks = [pantsColor, "nero"]; jacket = ["nero", "blu_navy", "grigio_scuro"];
    }
  } else if (occasion === "semiformale") {
    if (pantsCat === "neutral_dark" || pantsColor === "blu_navy") {
      shoes = ["nero", "marrone_scuro", "cognac", "cuoio"]; belt = ["nero", "marrone_scuro", "cognac", "cuoio"]; socks = [pantsColor, "nero", "grigio_scuro", "blu_navy"]; jacket = ["blu_navy", "grigio_scuro", "nero", "cammello", "marrone"];
    } else if (pantsCat === "neutral_mid" || pantsCat === "neutral_light") {
      shoes = ["marrone_scuro", "marrone", "cognac", "cuoio"]; belt = ["marrone_scuro", "marrone", "cognac", "cuoio"]; socks = [pantsColor, "beige", "grigio_chiaro"]; jacket = ["blu_navy", "grigio_scuro", "nero", "marrone_scuro", "cammello"];
    } else if (pantsCat === "brown") {
      shoes = ["marrone_scuro", "marrone", "cognac"]; belt = ["marrone_scuro", "marrone", "cognac"]; socks = [pantsColor, "marrone", "beige"]; jacket = ["blu_navy", "grigio_scuro", "beige", "cammello"];
    } else if (pantsColor === "verde_oliva" || pantsColor === "verde_petrolio") {
      shoes = ["marrone_scuro", "marrone", "cognac", "cuoio"]; belt = ["marrone_scuro", "marrone", "cognac"]; socks = [pantsColor, "marrone", "beige"]; jacket = ["blu_navy", "beige", "cammello", "marrone"];
    } else if (pantsColor === "bordeaux") {
      shoes = ["nero", "marrone_scuro"]; belt = ["nero", "marrone_scuro"]; socks = ["bordeaux", "nero", "grigio_scuro"]; jacket = ["nero", "blu_navy", "grigio_scuro", "cammello"];
    } else {
      shoes = ["nero", "marrone_scuro", "cognac"]; belt = ["nero", "marrone_scuro", "cognac"]; socks = [pantsColor, "nero", "grigio"]; jacket = ["blu_navy", "nero", "grigio_scuro", "cammello"];
    }
  } else {
    // casual
    if (pantsCat === "neutral_dark" || pantsColor === "blu_navy" || pantsColor === "blu" || pantsColor === "jeans") {
      shoes = ["bianco", "nero", "marrone_scuro", "marrone", "cognac", "cuoio", "grigio", "verde_militare", "beige"]; belt = ["nero", "marrone_scuro", "marrone", "cognac", "cuoio"]; socks = [pantsColor, "nero", "bianco", "grigio"]; jacket = ["nero", "blu_navy", "grigio_scuro", "verde_oliva", "verde_militare", "cammello", "marrone", "beige", "bordeaux", "verde_petrolio"];
    } else if (pantsCat === "neutral_light" || pantsCat === "neutral_mid") {
      shoes = ["bianco", "marrone", "cognac", "cuoio", "nero", "beige", "verde_oliva"]; belt = ["marrone", "cognac", "cuoio", "nero"]; socks = ["bianco", "beige", pantsColor, "grigio_chiaro"]; jacket = ["blu_navy", "blu", "verde_oliva", "verde_bosco", "marrone", "cammello", "nero", "bordeaux", "grigio_scuro", "verde_petrolio"];
    } else if (pantsCat === "brown") {
      shoes = ["marrone_scuro", "marrone", "cognac", "cuoio", "bianco", "beige"]; belt = ["marrone_scuro", "marrone", "cognac", "cuoio"]; socks = [pantsColor, "beige", "bianco", "marrone"]; jacket = ["blu_navy", "verde_oliva", "verde_bosco", "beige", "cammello", "nero", "grigio_scuro"];
    } else if (pantsCat === "green") {
      shoes = ["marrone_scuro", "marrone", "cognac", "cuoio", "bianco", "nero", "beige"]; belt = ["marrone_scuro", "marrone", "cognac"]; socks = [pantsColor, "marrone", "beige", "bianco"]; jacket = ["beige", "cammello", "marrone", "nero", "blu_navy"];
    } else if (pantsColor === "bordeaux") {
      shoes = ["nero", "marrone_scuro", "cognac"]; belt = ["nero", "marrone_scuro"]; socks = ["bordeaux", "nero", "grigio_scuro"]; jacket = ["nero", "blu_navy", "grigio_scuro", "cammello", "beige"];
    } else if (pantsColor === "senape" || pantsColor === "ocra") {
      shoes = ["marrone_scuro", "marrone", "cognac", "nero"]; belt = ["marrone_scuro", "marrone", "cognac"]; socks = [pantsColor, "marrone", "beige"]; jacket = ["blu_navy", "nero", "verde_oliva", "marrone_scuro"];
    } else {
      shoes = ["nero", "marrone_scuro", "marrone", "cognac", "bianco"]; belt = ["nero", "marrone_scuro", "marrone"]; socks = [pantsColor, "nero", "grigio", "bianco"]; jacket = ["nero", "blu_navy", "grigio_scuro", "cammello", "beige"];
    }
  }

  shoes = [...new Set(shoes)].filter(c => ALL_COLORS[c]);
  socks = [...new Set(socks)].filter(c => ALL_COLORS[c]);
  belt = [...new Set(belt)].filter(c => ALL_COLORS[c]);
  jacket = [...new Set(jacket)].filter(c => ALL_COLORS[c]);

  return enrichAccessories(occasion, pantsColor, { shoes, socks, belt, jacket });
}

// Colori aggiuntivi per scarpe, calzini, cinture e giacche: sempre classici per l'occasione.
const EXTRA_ACCESSORIES = {
  formale: {
    shoes: ["bordeaux", "cioccolato"],
    belt: ["bordeaux", "cioccolato"],
    socks: ["blu_notte", "antracite", "bordeaux"],
    jacket: ["blu_notte", "carbone"],
  },
  semiformale: {
    shoes: ["tabacco", "bordeaux", "blu_navy", "beige", "cioccolato"],
    belt: ["tabacco", "bordeaux", "blu_navy", "cioccolato"],
    socks: ["bordeaux", "verde_scuro", "blu_navy", "cammello", "grigio_scuro", "prugna"],
    jacket: ["tortora", "verde_scuro", "blu", "blu_notte", "verde_oliva", "beige"],
  },
  casual: {
    shoes: ["tabacco", "bordeaux", "verde_oliva", "rosso", "panna", "tortora", "blu_navy"],
    belt: ["tabacco", "bordeaux", "verde_oliva", "blu_navy", "beige"],
    socks: ["senape", "bordeaux", "verde_bosco", "rosso", "blu", "panna", "ocra"],
    jacket: ["jeans", "verde_salvia", "cognac", "tabacco", "ruggine", "senape", "blu", "panna"],
  },
};
// Con pantaloni di questi colori i colori vivaci di scarpe/calzini restano equilibrati
const CALM_BASE = new Set(["neutral_dark", "neutral_mid", "neutral_light", "blue"]);
function enrichAccessories(occasion, pantsColor, acc) {
  const extra = EXTRA_ACCESSORIES[occasion] || EXTRA_ACCESSORIES.casual;
  const pCat = ALL_COLORS[pantsColor]?.category || "neutral_mid";
  const vivid = (c) => ["red", "warm", "green", "pink", "purple"].includes(ALL_COLORS[c]?.category);
  const ok = (c) => ALL_COLORS[c] && c !== pantsColor && (CALM_BASE.has(pCat) || !vivid(c));
  const out = {};
  for (const k of ["shoes", "socks", "belt", "jacket"]) {
    out[k] = [...new Set([...(acc[k] || []), ...(extra[k] || []).filter(ok)])];
  }
  // calzini: sempre ammesso anche il tono su tono col pantalone
  if (pantsColor && ALL_COLORS[pantsColor] && !out.socks.includes(pantsColor)) out.socks.unshift(pantsColor);
  return out;
}

// Regole generali di abbinamento top/pantalone, usate in aggiunta alle tabelle:
// i neutri vanno con tutto; tra colori, solo coppie classiche.
const CLASSIC_PAIRS = {
  blue: ["brown", "earth", "warm", "pink", "red"],
  green: ["brown", "earth", "warm"],
  brown: ["blue", "green", "pink"],
  earth: ["blue", "green"],
  warm: ["blue", "brown"],
  pink: ["blue", "brown"],
  red: ["blue"],
  purple: [],
};
// Classico autunnale: i marroni con i rossi profondi, i toni terra e il prugna (es. pantalone marrone e maglia bordeaux)
const AUTUMN_BROWNS = new Set(["marrone", "marrone_scuro", "cioccolato", "tabacco", "cuoio", "cognac", "cammello"]);
const AUTUMN_DEEP = new Set(["bordeaux", "borgogna", "mattone", "ruggine", "terracotta", "prugna"]);
export const autumnPair = (a, b) => (AUTUMN_BROWNS.has(a) && AUTUMN_DEEP.has(b)) || (AUTUMN_BROWNS.has(b) && AUTUMN_DEEP.has(a));
const AUTUMN_DARK = new Set(["marrone_scuro", "cioccolato", "bordeaux", "borgogna", "prugna"]);
/** Entrambi molto scuri: serve un punto chiaro (panna, beige…) per alleggerire */
export const autumnDark = (a, b) => AUTUMN_DARK.has(a) && AUTUMN_DARK.has(b);

// ─────────────────────────────────────────────────────────────
// Regola dei consulenti d'immagine per due colori non neutri.
// Neutri "da guardaroba": vanno con quasi tutto (navy, denim, marroni, cammello, oliva, militare).
// Due colori vanno insieme, salvo le stonature riconosciute:
//  · due colori accesi di famiglie diverse (es. viola e giallo vivi, arancione e rosa vivi);
//  · rosso o rosa accesi con verde pieno (effetto "Natale"), rosso acceso con viola;
//  · il verde lime solo con neutri, blu e verdi.
// I casi "quasi uguali" (due bianchi diversi, due marroni identici…) li scarta pairOK.
// ─────────────────────────────────────────────────────────────
const WARDROBE_NEUTRAL = new Set(["blu_navy", "blu_notte", "jeans", "indaco", "cammello", "marrone", "marrone_scuro",
  "cioccolato", "tabacco", "cognac", "cuoio", "corda", "verde_oliva", "verde_militare"]);
const _hslOf = (k) => {
  const h = ALL_COLORS[k]?.hex || "#808080";
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (hh * 60 + 360) % 360, s, l };
};
// "Acceso" = colore protagonista: croma percettiva (CIE Lab) alta e non scuro, come isStatement del motore di stile
const labCL = (k) => {
  const n = parseInt((ALL_COLORS[k]?.hex || "#808080").slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const X = f((c[0] * 0.4124 + c[1] * 0.3576 + c[2] * 0.1805) / 0.95047), Y = f(c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722), Z = f((c[0] * 0.0193 + c[1] * 0.1192 + c[2] * 0.9505) / 1.08883);
  return { L: 116 * Y - 16, C: Math.hypot(500 * (X - Y), 200 * (Y - Z)) };
};
const isVividColor = (k) => { const { L, C } = labCL(k); return C >= 55 && L >= 30; };
const famOf = (k) => ({ warm: "yellow", earth: "orange" }[ALL_COLORS[k]?.category] || ALL_COLORS[k]?.category || "");
const plainNeutral = (k) => { const c = ALL_COLORS[k]?.category || ""; return c.startsWith("neutral") || c === "metal" || WARDROBE_NEUTRAL.has(k); };
const VIVID_RED = new Set(["rosso", "carminio", "corallo", "ciclamino", "rosa"]);
const FULL_GREEN = new Set(["verde_bosco", "verde_scuro", "verde_smeraldo", "verde_lime", "verde_menta"]);

/** Vera stonatura tra due colori: non si propone in nessuna occasione */
export function colorClash(a, b) {
  if (!a || !b || a === b || plainNeutral(a) || plainNeutral(b)) return false;
  const fa = famOf(a), fb = famOf(b);
  if (a === "verde_lime" || b === "verde_lime") { const o = a === "verde_lime" ? fb : fa; if (!["blue", "green"].includes(o)) return true; }
  if (isVividColor(a) && isVividColor(b)) {
    const ha = _hslOf(a).h, hb = _hslOf(b).h, dh = Math.min(Math.abs(ha - hb), 360 - Math.abs(ha - hb));
    if (fa !== fb || dh > 25) return true;
  }
  const pair = (x, y) => (fa === x && fb === y) || (fa === y && fb === x);
  const redOf = fa === "red" || fa === "pink" ? a : b, other = redOf === a ? b : a;
  if ((pair("red", "green") || pair("pink", "green")) && VIVID_RED.has(redOf) && FULL_GREEN.has(other)) return true;
  // arancione e corallo accesi: niente verdi pieni né viola (complementari troppo forti)
  if (["arancione", "corallo"].some((k) => k === a || k === b) && (FULL_GREEN.has(a) || FULL_GREEN.has(b) || fa === "purple" || fb === "purple")) return true;
  // arancione acceso e blu elettrico: complementari troppo forti (col blu navy invece è un classico)
  if (["arancione", "corallo"].some((k) => k === a || k === b) && ["blu", "cobalto"].some((k) => k === a || k === b)) return true;
  // viola pieno e giallo acceso: complementari che stonano (prugna e senape, più spenti, invece vanno)
  if (["viola", "ametista"].some((k) => k === a || k === b) && (fa === "yellow" || fb === "yellow") && (isVividColor(a) || isVividColor(b))) return true;
  // rosso acceso e viola: si fanno a pugni (bordeaux e prugna, entrambi profondi, invece convivono)
  if (pair("red", "purple") && ["rosso", "carminio", "corallo"].some((k) => k === a || k === b)) return true;
  return false;
}

function ruleCompatible(topColor, pantsColor) {
  if (!topColor || !pantsColor || topColor === pantsColor) return false;
  if (colorClash(topColor, pantsColor)) return false;
  if (autumnPair(topColor, pantsColor)) return true;
  // due colori veri (o un colore e un neutro da guardaroba) senza stonature: stanno insieme
  if (!(ALL_COLORS[topColor]?.category || "").startsWith("neutral") && !(ALL_COLORS[pantsColor]?.category || "").startsWith("neutral")) return true;
  const a = ALL_COLORS[topColor]?.category || "", b = ALL_COLORS[pantsColor]?.category || "";
  const na = a.startsWith("neutral"), nb = b.startsWith("neutral");
  if (na && nb) return !(a === "neutral_light" && b === "neutral_light"); // evita il total-chiaro piatto
  if (na || nb) return true;
  return (CLASSIC_PAIRS[a] || []).includes(b) || (CLASSIC_PAIRS[b] || []).includes(a);
}

/** Due colori stanno bene insieme? (neutri con tutto, stessa famiglia, coppie classiche) */
export function colorsGoTogether(a, b) {
  if (!a || !b) return true;
  if (a === b) return true;
  if (colorClash(a, b)) return false;
  if (autumnPair(a, b)) return true;
  const ca = ALL_COLORS[a]?.category || "", cb = ALL_COLORS[b]?.category || "";
  if (ca.startsWith("neutral") || cb.startsWith("neutral") || ca === "metal" || cb === "metal") return true;
  // stessa regola di maglia e pantalone: due colori stanno insieme salvo le stonature riconosciute
  return true;
}

/** Gioielli: oro per palette calde, argento per palette fredde, perle e neutri sempre */
export function orderJewelsForTop(list, topColor) {
  const cat = ALL_COLORS[topColor]?.category || "";
  const warm = ["warm", "earth", "red", "brown", "pink"].includes(cat);
  const cool = ["blue", "green", "purple"].includes(cat);
  if (warm) return list.filter(c => c !== "argento");
  if (cool) return list.filter(c => c !== "oro" && c !== "oro_rosa");
  return list;
}

export function getMatchingPantsColors(occasion, topColor) {
  const allPantsForOccasion = getPantsColors(occasion);
  const matchesForTop = TOP_TO_PANTS[topColor] || [];
  return allPantsForOccasion.filter(c => !colorClash(topColor, c) && (matchesForTop.includes(c) || ruleCompatible(topColor, c)));
}

export function getMatchingTopColors(occasion, pantsColor) {
  const allTopsForOccasion = getTopColors(occasion);
  const matchesForPants = PANTS_TO_TOP[pantsColor] || [];
  return allTopsForOccasion.filter(c => !colorClash(c, pantsColor) && (matchesForPants.includes(c) || ruleCompatible(c, pantsColor)));
}

export function getAccessories(occasion, topColor, pantsColor) {
  return getAccessoryColors(occasion, topColor, pantsColor);
}

function isShoeBeltCompatible(shoeColor, beltColor, occasion) {
  if (!shoeColor || !beltColor) return true;
  if (shoeColor === beltColor) return true;
  const shoesCat = ALL_COLORS[shoeColor]?.category;
  const beltCat = ALL_COLORS[beltColor]?.category;
  const isNeutral = (c) => c?.startsWith("neutral");
  const isBrownish = (c) => c === "brown" || c === "earth";
  if (occasion === "formale") return shoeColor === beltColor;
  if (isNeutral(shoesCat) && isNeutral(beltCat)) return true;
  if (isNeutral(shoesCat) || isNeutral(beltCat)) return true;
  if (isBrownish(shoesCat) && isBrownish(beltCat)) return true;
  if (shoesCat === beltCat) return true;
  return false;
}

function isSocksCompatible(socksColor, anchorColor) {
  if (!socksColor || !anchorColor) return true;
  if (socksColor === anchorColor) return true;
  const socksCat = ALL_COLORS[socksColor]?.category;
  const anchorCat = ALL_COLORS[anchorColor]?.category;
  const isNeutral = (c) => c?.startsWith("neutral");
  if (isNeutral(socksCat)) return true;
  if (socksCat === anchorCat) return true;
  return false;
}

export function filterAccessoriesBySelection(occasion, baseAccessories, selectedAccessories) {
  const { shoes: selShoes, belt: selBelt } = selectedAccessories;
  const isNeutral = (c) => c?.startsWith("neutral");
  const isBrownish = (c) => c === "brown" || c === "earth";

  let filteredShoes = [...baseAccessories.shoes];
  let filteredSocks = [...baseAccessories.socks];
  let filteredBelt = [...baseAccessories.belt];
  let filteredJacket = [...baseAccessories.jacket];
  let filteredHat = [...(baseAccessories.hat || [])];

  if (selBelt !== null && selBelt) {
    const f = filteredShoes.filter(c => isShoeBeltCompatible(c, selBelt, occasion));
    if (f.length > 0) filteredShoes = f;
  }

  if (selShoes) {
    const f = filteredBelt.filter(c => isShoeBeltCompatible(selShoes, c, occasion));
    if (f.length > 0) filteredBelt = f;
  }

  const socksAnchor = selShoes || selBelt;
  if (socksAnchor) {
    const f = filteredSocks.filter(c => isSocksCompatible(c, socksAnchor));
    if (f.length > 0) filteredSocks = f;
  }

  const jacketAnchor = selShoes || selBelt;
  if (jacketAnchor) {
    const anchorCat = ALL_COLORS[jacketAnchor]?.category;
    const f = filteredJacket.filter(c => {
      const cat = ALL_COLORS[c]?.category;
      return isNeutral(cat) || cat === anchorCat || isNeutral(anchorCat) ||
        cat === "blue" || cat === "green" || isBrownish(cat);
    });
    if (f.length > 0) filteredJacket = f;
  }

  return {
    shoes: filteredShoes,
    socks: filteredSocks,
    belt: filteredBelt,
    jacket: filteredJacket,
    hat: filteredHat,
  };
}

// ========================
// CAPPELLO: colori abbinati per occasione/outfit
// ========================

export function getHatColors(occasion, pantsColor, topColor) {
  const pantsCat = ALL_COLORS[pantsColor]?.category || "";
  const topCat = ALL_COLORS[topColor]?.category || "";
  const isNeutral = (c) => c?.startsWith("neutral");

  if (occasion === "formale") {
    return ["nero", "grigio_scuro", "antracite", "blu_navy", "grigio", "marrone_scuro", "blu_notte", "cammello"].filter(c => ALL_COLORS[c]);
  }

  if (occasion === "semiformale") {
    return ["nero", "grigio_scuro", "blu_navy", "grigio", "marrone_scuro", "cammello", "beige", "antracite", "tabacco", "verde_oliva", "bordeaux", "tortora", "blu_notte"].filter(c => ALL_COLORS[c]);
  }

  const base = ["nero", "grigio_scuro", "grigio", "blu_navy", "cammello", "beige", "marrone_scuro", "marrone"];

  // Add colors matching the outfit's categories (deterministic: sorted by key name)
  const extras = Object.keys(ALL_COLORS).sort().filter(k => {
    if (base.includes(k)) return false;
    const cat = ALL_COLORS[k]?.category;
    return cat === pantsCat || cat === topCat || isNeutral(cat);
  });

  return cleanGarmentColors([...base, ...extras]);
}

// Risolve top/pants da una coppia qualsiasi di capi
export function resolveTopPantsFromPair(garment1, garment2, color1, color2) {
  if (garment1 === "top" && garment2 === "pants") return { topColor: color1, pantsColor: color2 };
  if (garment1 === "pants" && garment2 === "top") return { topColor: color2, pantsColor: color1 };
  if (garment1 === "top") return { topColor: color1, pantsColor: null };
  if (garment2 === "top") return { topColor: color2, pantsColor: null };
  if (garment1 === "pants") return { topColor: null, pantsColor: color1 };
  if (garment2 === "pants") return { topColor: null, pantsColor: color2 };
  return { topColor: null, pantsColor: null };
}

// ========================
// HELPER SIMMETRICI per abbinamenti tra capi
// Ogni funzione è usata in ENTRAMBE le direzioni per garantire simmetria
// ========================

/** Scarpe compatibili dato il colore del capo anchor (top o pants) */
function _shoesForAnchor(occasion, anchorCat) {
  if (occasion === "formale") return ["nero", "marrone_scuro", "bordeaux", "cioccolato"];
  if (anchorCat === "neutral_dark")  return ["nero", "marrone_scuro", "grigio", "cognac", "bianco", "bordeaux", "tabacco"];
  if (anchorCat === "neutral_light") return ["nero", "marrone_scuro", "marrone", "cognac", "bianco", "beige", "grigio", "cuoio"];
  if (anchorCat === "neutral_mid")   return ["nero", "marrone_scuro", "marrone", "cognac", "beige", "grigio"];
  if (anchorCat === "blue")          return ["nero", "marrone_scuro", "marrone", "cognac", "bianco", "beige", "tabacco", "bordeaux", "panna"];
  if (anchorCat === "brown" || anchorCat === "earth" || anchorCat === "warm") return ["marrone_scuro", "marrone", "cognac", "cuoio", "beige", "nero", "tabacco", "panna"];
  if (anchorCat === "green")         return ["marrone_scuro", "marrone", "cognac", "cuoio", "nero", "beige", "tabacco", "panna"];
  if (anchorCat === "red" || anchorCat === "pink" || anchorCat === "purple") return ["nero", "marrone_scuro", "grigio", "cognac"];
  return ["nero", "marrone_scuro", "marrone", "cognac", "bianco", "beige"];
}

/** Giacca compatibile dato il colore del capo anchor (top o pants) */
function _jacketForAnchor(occasion, anchorCat, garmentPool) {
  if (occasion === "formale") return ["nero", "grigio_scuro", "blu_navy", "antracite"];
  if (anchorCat === "neutral_dark")  return ["grigio_scuro", "antracite", "blu_navy", "bordeaux", "verde_oliva"];
  if (anchorCat === "neutral_light") return ["nero", "grigio_scuro", "blu_navy", "marrone_scuro", "cammello", "verde_oliva", "bordeaux", "verde_petrolio"];
  if (anchorCat === "neutral_mid")   return ["nero", "grigio_scuro", "blu_navy", "marrone", "cammello", "bordeaux"];
  if (anchorCat === "blue")          return ["grigio_scuro", "nero", "antracite", "blu_navy", "cammello", "beige"];
  if (anchorCat === "brown" || anchorCat === "earth" || anchorCat === "warm") return ["marrone_scuro", "marrone", "cammello", "verde_oliva", "nero"];
  if (anchorCat === "green")         return ["marrone_scuro", "cammello", "nero", "beige", "verde_oliva"];
  if (anchorCat === "red" || anchorCat === "pink" || anchorCat === "purple") return ["nero", "grigio_scuro", "antracite", "blu_navy"];
  return ["nero", "grigio_scuro", "blu_navy", "marrone", "cammello", "beige", "verde_oliva", "bordeaux"];
}

/** Pantaloni compatibili data la categoria della giacca */
function _pantsForJacket(occasion, jacketCat, pantsPool) {
  if (occasion === "formale") return pantsPool.filter(c => ALL_COLORS[c]?.category?.startsWith("neutral"));
  if (jacketCat === "neutral_dark")  return pantsPool;
  if (jacketCat === "neutral_light") return pantsPool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral") || cat === "blue"; });
  if (jacketCat === "neutral_mid")   return pantsPool;
  if (jacketCat === "blue")          return pantsPool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral") || cat === "blue"; });
  if (jacketCat === "brown" || jacketCat === "earth") return pantsPool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral") || cat === "blue" || cat === "green" || cat === "brown"; });
  if (jacketCat === "green")         return pantsPool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral") || cat === "blue" || cat === "brown"; });
  if (jacketCat === "red" || jacketCat === "pink" || jacketCat === "purple") return pantsPool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral"); });
  return pantsPool;
}

/** Top compatibili data la categoria della giacca */
function _topForJacket(jacketCat, topsPool) {
  if (jacketCat === "neutral_dark" || jacketCat === "neutral_mid") return topsPool;
  if (jacketCat === "neutral_light") return topsPool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral") || cat === "blue" || cat === "pink"; });
  if (jacketCat === "blue")          return topsPool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral") || cat === "blue" || cat === "pink"; });
  if (jacketCat === "brown" || jacketCat === "earth") return topsPool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral") || cat === "blue" || cat === "green"; });
  if (jacketCat === "green")         return topsPool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral") || cat === "brown" || cat === "earth"; });
  if (jacketCat === "red" || jacketCat === "pink" || jacketCat === "purple") return topsPool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral"); });
  return topsPool;
}

/** Scarpe compatibili data la categoria della giacca (stesso set di jacket+shoes e shoes+jacket) */
function _shoesForJacket(occasion, jacketCat) {
  if (occasion === "formale") return ["nero", "marrone_scuro"];
  if (jacketCat === "neutral_dark")  return ["nero", "marrone_scuro", "grigio", "cognac"];
  if (jacketCat === "neutral_light") return ["bianco", "beige", "cognac", "marrone", "nero"];
  if (jacketCat === "neutral_mid")   return ["nero", "marrone_scuro", "marrone", "cognac", "grigio"];
  if (jacketCat === "blue")          return ["nero", "marrone_scuro", "cognac", "bianco"];
  if (jacketCat === "brown" || jacketCat === "earth") return ["marrone_scuro", "marrone", "cognac", "cuoio", "beige"];
  if (jacketCat === "green")         return ["marrone_scuro", "cognac", "cuoio", "nero"];
  if (jacketCat === "red" || jacketCat === "pink" || jacketCat === "purple") return ["nero", "marrone_scuro", "grigio"];
  return ["nero", "marrone_scuro", "marrone", "cognac", "bianco", "beige"];
}

/** Top/pants compatibili dato il colore delle scarpe */
function _garmentPoolForShoes(shoesCat, pool, extraCats = []) {
  if (shoesCat === "neutral_dark") return pool;
  const allowedCats = ["neutral_light", "neutral_mid", "neutral_dark", ...extraCats];
  if (shoesCat === "neutral_light") return pool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral") || extraCats.includes(cat); });
  if (shoesCat === "neutral_mid")   return pool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral") || cat === "blue" || cat === "green" || cat === "brown"; });
  if (shoesCat === "brown" || shoesCat === "earth") return pool.filter(c => { const cat = ALL_COLORS[c]?.category; return cat?.startsWith("neutral") || cat === "blue" || cat === "green" || cat === "brown"; });
  return pool;
}

// Dato un capo e un colore, restituisce i colori abbinabili per il secondo capo
export function getMatchingColorsForPair(occasion, garment1, garment2, color1) {
  return cleanGarmentColors(_matchingForPair(occasion, garment1, garment2, color1));
}

function _matchingForPair(occasion, garment1, garment2, color1) {
  // top ↔ pants: usa le tabelle TOP_TO_PANTS / PANTS_TO_TOP (già simmetriche by design)
  if (garment1 === "top"   && garment2 === "pants") return getMatchingPantsColors(occasion, color1);
  if (garment1 === "pants" && garment2 === "top")   return getMatchingTopColors(occasion, color1);

  const cat1 = ALL_COLORS[color1]?.category;

  // ── top ↔ shoes (stessa logica in entrambe le direzioni) ──
  if (garment1 === "top" && garment2 === "shoes") {
    return _shoesForAnchor(occasion, cat1).filter(c => ALL_COLORS[c]);
  }
  if (garment1 === "shoes" && garment2 === "top") {
    // inverse: quali top vanno bene per queste scarpe?
    const tops = getTopColors(occasion);
    return _garmentPoolForShoes(cat1, tops, ["blue", "green", "pink"]);
  }

  // ── pants ↔ shoes (stessa logica) ──
  if (garment1 === "pants" && garment2 === "shoes") {
    return _shoesForAnchor(occasion, cat1).filter(c => ALL_COLORS[c]);
  }
  if (garment1 === "shoes" && garment2 === "pants") {
    const pants = getPantsColors(occasion);
    return _garmentPoolForShoes(cat1, pants, ["blue", "green", "brown"]);
  }

  // ── top ↔ jacket (stessa logica helper) ──
  if (garment1 === "top" && garment2 === "jacket") {
    return _jacketForAnchor(occasion, cat1).filter(c => ALL_COLORS[c]);
  }
  if (garment1 === "jacket" && garment2 === "top") {
    return _topForJacket(cat1, getTopColors(occasion));
  }

  // ── pants ↔ jacket (stessa logica helper) ──
  if (garment1 === "pants" && garment2 === "jacket") {
    return _jacketForAnchor(occasion, cat1).filter(c => ALL_COLORS[c]);
  }
  if (garment1 === "jacket" && garment2 === "pants") {
    return _pantsForJacket(occasion, cat1, getPantsColors(occasion));
  }

  // ── shoes ↔ jacket (stessa logica helper) ──
  if (garment1 === "shoes" && garment2 === "jacket") {
    // scarpe→giacca: usa la categoria scarpe come anchor della giacca
    return _shoesForJacket(occasion, cat1).filter(c => ALL_COLORS[c]);
  }
  if (garment1 === "jacket" && garment2 === "shoes") {
    return _shoesForJacket(occasion, cat1).filter(c => ALL_COLORS[c]);
  }

  return getTopColors(occasion);
}

// Restituisce i colori del primo capo dato l'occasione
export function getColorsForGarment(occasion, garment) {
  return cleanGarmentColors(_colorsForGarment(occasion, garment));
}

function _colorsForGarment(occasion, garment) {
  if (garment === "top") return getTopColors(occasion);
  if (garment === "pants") return getPantsColors(occasion);
  if (garment === "shoes") {
    if (occasion === "formale") return ["nero", "marrone_scuro", "bordeaux", "cioccolato"].filter(c => ALL_COLORS[c]);
    if (occasion === "semiformale") return ["nero", "marrone_scuro", "marrone", "cognac", "cuoio", "grigio", "tabacco", "bordeaux", "blu_navy", "beige", "cioccolato"].filter(c => ALL_COLORS[c]);
    return ["nero", "marrone_scuro", "marrone", "cognac", "cuoio", "bianco", "grigio", "beige", "blu_navy", "verde_militare", "tabacco", "bordeaux", "panna", "rosso", "verde_oliva", "tortora", "jeans"].filter(c => ALL_COLORS[c]);
  }
  if (garment === "jacket") {
    if (occasion === "formale") return ["nero", "grigio_scuro", "antracite", "blu_navy", "blu_notte", "grigio", "grigio_chiaro", "beige"].filter(c => ALL_COLORS[c]);
    if (occasion === "semiformale") return ["nero", "grigio_scuro", "antracite", "blu_navy", "grigio", "marrone_scuro", "cammello", "bordeaux", "verde_petrolio", "blu_notte", "tortora", "verde_scuro", "blu", "beige", "verde_oliva"].filter(c => ALL_COLORS[c]);
    return ["nero", "grigio_scuro", "antracite", "blu_navy", "grigio", "marrone_scuro", "marrone", "cammello", "beige", "bordeaux", "verde_oliva", "verde_militare", "verde_petrolio", "jeans", "verde_salvia", "cognac", "tabacco", "ruggine", "senape", "blu", "panna", "tortora"].filter(c => ALL_COLORS[c]);
  }
  return getTopColors(occasion);
}

// ========================
// BICOLORE: colori secondari compatibili con il primario
// ========================
export function getCompatibleSecondColors(primaryColorKey) {
  if (!primaryColorKey || !ALL_COLORS[primaryColorKey]) return [];
  const cat = ALL_COLORS[primaryColorKey]?.category;
  const isNeutralLight = cat === "neutral_light";
  const isNeutralDark  = cat === "neutral_dark";
  const isNeutralMid   = cat === "neutral_mid";
  const isPrimaryNeutral = cat?.startsWith("neutral");

  const compatible = [];
  Object.keys(ALL_COLORS).forEach(k => {
    if (k === primaryColorKey) return;
    const kCat = ALL_COLORS[k]?.category;
    // Same family always compatible
    if (kCat === cat) { compatible.push(k); return; }
    // BUG-08 fix: neutral_light ↔ neutral_dark are NOT good bicolor pairs (too harsh)
    if (isPrimaryNeutral && kCat?.startsWith("neutral")) {
      if (isNeutralLight && kCat === "neutral_dark") return;
      if (isNeutralDark  && kCat === "neutral_light") return;
      compatible.push(k); return;
    }
    // Neutral secondary always works with colored primary
    if (kCat?.startsWith("neutral")) { compatible.push(k); return; }
    // Colored primary works with neutral secondaries (handled above) and same family (handled above)
    // For cross-family vivid pairs: only allow if primary is neutral
    if (isPrimaryNeutral) { compatible.push(k); return; }
  });

  return cleanGarmentColors(compatible);
}

// ========================
// REGOLA 3 TONALITÀ — blocco rigido
// ========================

const VIVID_CATEGORIES = new Set(["red","pink","purple","warm","earth","blue","green"]);

/** Restituisce le categorie vivide presenti nella lista di colorKey */
export function getVividCategories(colorKeys) {
  const cats = new Set();
  for (const k of colorKeys) {
    if (!k) continue;
    const cat = ALL_COLORS[k]?.category;
    if (cat && VIVID_CATEGORIES.has(cat)) cats.add(cat);
  }
  return cats;
}

/**
 * Filtra una lista di colori rimuovendo quelli che violerebbero il limite di 3 tonalità.
 * Se le cat vivide correnti sono già 3, rimuove i colori di cat nuove.
 * Se sono <3, restituisce tutti.
 */
export function filterByToneLimit(colorKeys, currentVividColors) {
  const currentCats = getVividCategories(currentVividColors);
  if (currentCats.size < 3) return colorKeys;
  return colorKeys.filter(k => {
    const cat = ALL_COLORS[k]?.category;
    if (!cat || !VIVID_CATEGORIES.has(cat)) return true; // neutri sempre ok
    return currentCats.has(cat); // ok solo se categoria già presente
  });
}

// ========================
// VESTITO DONNA — palette dedicate
// Il bianco e i suoi derivati NON sono proposti per vestiti in occasioni formali.
// ========================

const DRESS_FORMALE_SERA = [
  "nero", "blu_notte", "bordeaux", "verde_smeraldo", "prugna", "antracite", "oro",
];
const DRESS_FORMALE_GIORNO = [
  "cipria", "celeste", "verde_salvia", "lilla", "pesca", "azzurro_polvere", "blu",
];
const DRESS_SEMIFORMALE_GIORNO = [
  "cipria", "celeste", "azzurro", "blu", "blu_chiaro", "verde_salvia", "verde_menta",
  "lilla", "lavanda", "rosa_cipria", "rosa_pastello", "pesca", "salmone", "turchese",
  "acquamarina", "beige", "sabbia", "tortora", "grigio_chiaro", "perla", "azzurro_polvere", "giallo_pastello",
];
const DRESS_SEMIFORMALE_SERA = [
  "nero", "blu_navy", "blu_notte", "blu", "indaco", "cobalto", "bordeaux", "borgogna",
  "prugna", "viola", "melanzana", "verde_smeraldo", "verde_petrolio", "antracite", "grigio_scuro",
  "carbone", "talpa", "rosa", "ciclamino", "oro",
];
const DRESS_CASUAL_GIORNO = [
  "bianco", "avorio", "panna", "beige", "sabbia", "celeste", "azzurro", "blu", "blu_chiaro", "jeans",
  "verde_salvia", "verde_menta", "verde_oliva", "verde_bosco", "rosa_cipria", "rosa_pastello",
  "lilla", "lavanda", "pesca", "salmone", "corallo", "turchese", "acquamarina", "giallo_pastello",
  "miele", "cammello", "tortora", "grigio_chiaro", "grigio", "cipria", "azzurro_polvere", "senape", "verde_lime",
];
const DRESS_CASUAL_SERA = [
  "nero", "grigio_scuro", "antracite", "carbone", "blu_navy", "blu_notte", "blu", "jeans", "indaco", "cobalto",
  "bordeaux", "borgogna", "rosso", "carminio", "viola", "melanzana", "prugna", "ametista",
  "verde_smeraldo", "verde_petrolio", "verde_scuro", "verde_militare", "marrone_scuro", "cioccolato",
  "ciclamino", "rosa", "ruggine", "terracotta", "cannella", "talpa", "oro",
];

function uniqArr(arr) { return [...new Set(arr)]; }

export function getDressColors(occasion, timeSlot) {
  let list;
  if (occasion === "formale") {
    list = timeSlot === "giorno" ? DRESS_FORMALE_GIORNO
         : timeSlot === "sera"   ? DRESS_FORMALE_SERA
         : uniqArr([...DRESS_FORMALE_GIORNO, ...DRESS_FORMALE_SERA]);
  } else if (occasion === "semiformale") {
    list = timeSlot === "giorno" ? DRESS_SEMIFORMALE_GIORNO
         : timeSlot === "sera"   ? DRESS_SEMIFORMALE_SERA
         : uniqArr([...DRESS_SEMIFORMALE_GIORNO, ...DRESS_SEMIFORMALE_SERA]);
  } else {
    list = timeSlot === "giorno" ? DRESS_CASUAL_GIORNO
         : timeSlot === "sera"   ? DRESS_CASUAL_SERA
         : uniqArr([...DRESS_CASUAL_GIORNO, ...DRESS_CASUAL_SERA]);
  }
  return cleanDuplicates(list);
}

// ========================
// ACCESSORI DONNA — Collant, Borsa, Gioielli
// ========================

// Collant: proposti solo con scarpe chiuse in occasioni formale/semiformale
// (il controllo scarpe chiuse avviene in Home)
export function getCollantColors(occasion) {
  // formale: solo velati; semiformale: anche coprenti classici
  const list = occasion === "semiformale"
    ? ["nudo", "nero_velato", "fumo", "nero", "blu_navy", "grigio_scuro", "bordeaux"]
    : ["nudo", "nero_velato", "fumo"];
  return list.filter(c => ALL_COLORS[c]);
}

const BORSA_FORMALE = ["nero", "grigio_scuro", "antracite", "blu_navy", "bordeaux", "marrone_scuro", "blu_notte", "verde_smeraldo", "oro", "argento", "cipria"];
const BORSA_SEMIFORMALE = ["nero", "grigio_scuro", "antracite", "blu_navy", "marrone_scuro", "marrone", "cammello", "beige", "bordeaux", "tortora", "talpa", "cognac", "verde_oliva", "rosa_antico", "cipria", "blu_notte"];
const BORSA_CASUAL = ["nero", "marrone_scuro", "marrone", "cammello", "beige", "cognac", "cuoio", "grigio", "grigio_scuro", "blu_navy", "bordeaux", "tortora", "verde_oliva", "sabbia", "rosso", "senape", "bianco", "jeans", "rosa_cipria", "panna", "verde_salvia", "tabacco"];

export function getBorsaColors(occasion) {
  const list = occasion === "formale" ? BORSA_FORMALE
             : occasion === "semiformale" ? BORSA_SEMIFORMALE
             : BORSA_CASUAL;
  return uniqArr(list).filter(c => ALL_COLORS[c]);
}

export function getGioielliColors(occasion) {
  if (occasion === "formale") return ["oro", "argento", "perle"].filter(c => ALL_COLORS[c]);
  if (occasion === "semiformale") return ["oro", "argento", "oro_rosa", "perle"].filter(c => ALL_COLORS[c]);
  return ["argento", "oro_rosa", "oro"].filter(c => ALL_COLORS[c]);
}