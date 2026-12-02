import type { Locale } from "./types";

export function formatPrice(value: number | null | undefined, locale: Locale = "ar"): string {
  if (value == null || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat(locale === "ar" ? "ar-LY" : "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number | null | undefined, locale: Locale = "ar"): string {
  if (value == null || Number.isNaN(value)) return "—";
  const formatted = new Intl.NumberFormat(locale === "ar" ? "ar-LY" : "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  }).format(value);
  return `${formatted}%`;
}

export function formatExchangeRate(value: number | null | undefined, locale: Locale = "ar"): string {
  if (value == null || Number.isNaN(value)) return "7.50";
  return new Intl.NumberFormat(locale === "ar" ? "ar-LY" : "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDateTime(timestamp: number, locale: Locale = "ar"): string {
  if (!timestamp) return "—";
  const date = new Date(timestamp * 1000);
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-LY" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function toLyd(usd: number | null | undefined, rate: number): number | null {
  if (usd == null || Number.isNaN(usd)) return null;
  return usd * rate;
}
