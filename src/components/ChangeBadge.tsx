"use client";

import { formatPercent, formatPrice } from "@/lib/format";
import type { Locale } from "@/lib/types";

export function ChangeBadge({
  change,
  percent,
  locale,
}: {
  change: number | null | undefined;
  percent: number | null | undefined;
  locale: Locale;
}) {
  const value = percent ?? 0;
  const positive = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold tabular-nums ${
        positive
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
          : "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
      }`}
    >
      <span>{formatPrice(change, locale)}</span>
      <span>({formatPercent(percent, locale)})</span>
    </span>
  );
}
