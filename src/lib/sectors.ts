import type { CuratedSector } from "./constants";
import { DEFAULT_STOCKS } from "./constants";
import type { Locale, StockSector } from "./types";

const curatedBySymbol = new Map(
  DEFAULT_STOCKS.map((stock) => [stock.symbol.toUpperCase(), stock] as const),
);

export function getCuratedMeta(symbol: string) {
  return curatedBySymbol.get(symbol.toUpperCase());
}

export function normalizeSector(value?: string | null): StockSector {
  if (!value) return "other";
  const v = value.toLowerCase();
  if (v.includes("tech") || v.includes("software") || v.includes("semicon") || v.includes("تكنو")) {
    return "technology";
  }
  if (v.includes("financ") || v.includes("bank") || v.includes("مال") || v.includes("مصرف")) {
    return "finance";
  }
  if (v.includes("health") || v.includes("pharma") || v.includes("bio") || v.includes("صح")) {
    return "healthcare";
  }
  if (v.includes("energy") || v.includes("oil") || v.includes("gas") || v.includes("طاق")) {
    return "energy";
  }
  if (
    v.includes("consumer") ||
    v.includes("retail") ||
    v.includes("food") ||
    v.includes("مستهلك") ||
    v.includes("تجزئة")
  ) {
    return "consumer";
  }
  if (
    v.includes("industr") ||
    v.includes("aerospace") ||
    v.includes("machinery") ||
    v.includes("صناع")
  ) {
    return "industrial";
  }
  if (v.includes("auto") || v.includes("vehicle") || v.includes("سيارات") || v.includes("سياراتي")) {
    return "automotive";
  }
  if (
    v === "technology" ||
    v === "finance" ||
    v === "healthcare" ||
    v === "energy" ||
    v === "consumer" ||
    v === "industrial" ||
    v === "automotive"
  ) {
    return v as CuratedSector;
  }
  return "other";
}

export function resolveSector(
  symbol: string,
  rowSector?: string | null,
  profileIndustry?: string | null,
): StockSector {
  const curated = getCuratedMeta(symbol);
  if (curated) return curated.sector;
  const fromRow = normalizeSector(rowSector);
  if (fromRow !== "other") return fromRow;
  return normalizeSector(profileIndustry);
}

export const SECTOR_LABELS: Record<StockSector | "all", { ar: string; en: string }> = {
  all: { ar: "الكل", en: "All" },
  technology: { ar: "التكنولوجيا", en: "Technology" },
  finance: { ar: "المالية", en: "Finance" },
  healthcare: { ar: "الصحة", en: "Healthcare" },
  energy: { ar: "الطاقة", en: "Energy" },
  consumer: { ar: "المستهلك", en: "Consumer" },
  industrial: { ar: "الصناعة", en: "Industrial" },
  automotive: { ar: "السيارات", en: "Automotive" },
  other: { ar: "أخرى", en: "Other" },
};

export function sectorLabel(sector: StockSector | "all", locale: Locale): string {
  return SECTOR_LABELS[sector][locale];
}
