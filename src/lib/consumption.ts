// Shared by the quantity calculator and the AI agent.
// Consumption rates from each product's official datasheet, keyed by catalog product id.
// rate = kg per m² (or per m² per mm of thickness when perMm). min/max = datasheet range.
// Products not listed here ask the user to enter the rate from the datasheet.
export type Rate = { rate: number; min?: number; max?: number; perMm?: boolean; liquid?: boolean; noteAr?: string; noteEn?: string };
export const CONSUMPTION_RATES: Record<string, Rate> = {
  "weber-003": { rate: 5, min: 3, max: 7 },        // webercol fix 401: 3–7 kg/m²
  "weber-006": { rate: 0.15 },                     // weberfloor eposil plus: 0.15 kg/m²
  "weber-002": { rate: 0.09, min: 0.083, max: 0.1, liquid: true, noteAr: "المعدل لطبقة واحدة — توصي النشرة الفنية بطبقتين", noteEn: "Rate is per coat — the datasheet recommends two coats" }, // AL ALMANY sealer: 10–12 m²/L per coat (Egypt TDS)
  "weber-008": { rate: 1.7, min: 1.5, max: 1.9, perMm: true }, // weberdry 100 FX: 1.7±0.2 kg/m²/1 mm WFT (Egypt TDS)
  "weber-009": { rate: 1.7, min: 1.6, max: 1.8, perMm: true }, // weberdry 110 FX: 1.7±0.1 kg/m²/1 mm WFT (Egypt TDS)
  "weber-010": { rate: 2, perMm: true },           // weberep 331 TX: 25 kg → 12.5 L
  "weber-011": { rate: 1.95, perMm: true },        // webertec 301: 25 kg → 12.5–13 L
  "weber-013": { rate: 1.3, perMm: true },         // weberep 360 FFR: 1.3 kg/m²/mm
  "weber-014": { rate: 5, min: 3, max: 7 },        // webercol plus: 3–7 kg/m²
  "weber-gyp-002": { rate: 0.28, min: 0.25, max: 0.31 }, // Gyproc Almomtaz 120: 3.2–4 m²/kg per coat
  "master-001": { rate: 0.43, min: 0.37, max: 0.5 },     // MasterBrace ADH 1414: 2–2.7 m²/kg
  "master-004": { rate: 1.85, perMm: true },       // MasterEmaco S 488: 1,850 kg/m³
  "master-005": { rate: 0.275, noteAr: "لكل م² من سطح حديد التسليح، بسماكة 40 ميكرون", noteEn: "Per m² of rebar surface, at 40 micron DFT" },                   // MasterEmaco 8100 AP: 0.275 kg/m² @ 40 µm
  "master-006": { rate: 1.95, perMm: true },       // MasterFlow 980: 30 kg → 15.2–15.6 L
  "master-007": { rate: 1.8, perMm: true },        // MasterSeal 550: 1.8 kg/m² per mm
  "master-008": { rate: 1.8, perMm: true },
};

// Pack size for products whose name doesn't carry it (used to pre-fill "package size").
// Only confirmed values: the client's original product names, or the Egypt datasheets they supply from.
export const PACKAGE_SIZES: Record<string, { size: number; liquid?: boolean }> = {
  "master-001": { size: 5 },   // MasterBrace ADH 1414 — client's product list: 5 kg
  "master-004": { size: 30 },  // MasterEmaco S 488 — client's product list: 30 kg
  "weber-010": { size: 25 },   // weberep 331 TX — Egypt TDS: 25 kg bag
  "weber-014": { size: 25 },   // webercol plus — Egypt pack: 25 kg
};

// Package size + unit parsed from names like "30كيلو", "12kg", "25لتر", "(400 ml)".
export function parsePackage(name: string): { size: number; liquid: boolean } | null {
  const m = name.match(/(\d+(?:\.\d+)?)\s*(كيلو|كجم|kg|لتر|ltr|l\b|ml)/i);
  if (!m) return null;
  const n = parseFloat(m[1]);
  const u = m[2].toLowerCase();
  if (u === "ml") return { size: n / 1000, liquid: true };
  return { size: n, liquid: u === "لتر" || u === "ltr" || u === "l" };
}
