import type { LayerKey } from "./types";

/** GeoServer layer name for each dashboard layer key (infrastrucure_master workspace). */
export const LAYER_NAMES: Record<LayerKey, string> = {
  desalination: "desalination_plants",
  purification: "purification_plants",
  pumping: "pumping_sations", // NOTE: matches the actual published typeName (typo'd upstream, not ours)
  reservoirs: "reservoirs",
  wells: "field_wells",
  observation: "well_observation",
  pipelines: "pibline",
};

/** Which property holds the region name, per layer — schemas aren't consistent. */
export const REGION_FIELD: Record<LayerKey, string> = {
  desalination: "RegName_ar",
  purification: "RegName_ar",
  pumping: "RegName_ar",
  reservoirs: "RegName_ar",
  pipelines: "RegName_ar",
  wells: "المنط",
  observation: "REGION",
};

export const REGION_RAW_VARIANTS: Record<string, string[]> = {
  "الحدود الشمالية": ["الحدود الشمالية", "الحدود الشماليه"],
  "المنطقة الشرقية": ["المنطقة الشرقية", "الشرقية"],
  "مكة المكرمة": ["مكة المكرمة", "مكة المكرمه"],
  "المدينة المنورة": ["المدينة المنورة", "المدينـة المنورة"],
};

export const KSA_REGIONS = [
  "الرياض", "مكة المكرمة", "المدينة المنورة", "القصيم", "المنطقة الشرقية",
  "عسير", "تبوك", "حائل", "الحدود الشمالية", "جازان", "نجران", "الباحة", "الجوف",
];

export const LAYER_LABELS_AR: Record<LayerKey, string> = {
  desalination: "محطات التحلية",
  purification: "محطات التنقية",
  pumping: "محطات الضخ",
  reservoirs: "الخزانات",
  wells: "آبار الإنتاج",
  observation: "آبار المراقبة",
  pipelines: "خطوط النقل",
};

export const COLORS: Record<LayerKey | "muted" | "red" | "green", string> = {
  desalination: "#3B82F6",
  purification: "#22C55E",
  pumping: "#8B5CF6",
  reservoirs: "#6366F1",
  pipelines: "#F59E0B",
  wells: "#14B8A6",
  observation: "#38BDF8",
  muted: "#8A99B3",
  red: "#F04F5A",
  green: "#22C55E",
};

export function normalizeRegionName(raw: string | null | undefined): string {
  if (!raw) return "غير محدد";
  const r = raw.trim();
  if (r.includes("شمال")) return "الحدود الشمالية";
  if (r === "مكة المكرمه") return "مكة المكرمة";
  if (r.includes("مدين")) return "المدينة المنورة";
  if (r === "الشرقية" || r === "المنطقة الشرقية") return "المنطقة الشرقية";
  return r;
}

export const RESERVOIR_CLASS_LABELS: Record<number, string> = {
  1: "استراتيجي",
  3: "تشغيلي (مياه منتجة)",
};

export const WELL_STATUS_WORKING = "تعمل";
export const WELL_STATUS_NOT_WORKING = "لاتعمل";