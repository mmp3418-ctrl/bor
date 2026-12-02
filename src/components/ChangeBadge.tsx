"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { formatPercent, formatPrice } from "@/lib/format";
import type { Locale } from "@/lib/types";

const iconProps = { strokeWidth: 1.75, absoluteStrokeWidth: true as const };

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
      dir="ltr"
      className={`inline-flex max-w-full shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold tabular-nums ${
        positive
          ? "bg-[var(--success-soft)] text-[var(--success)]"
          : "bg-[var(--danger-soft)] text-[var(--danger)]"
      }`}
    >
      {positive ? (
        <TrendingUp className="h-3.5 w-3.5 shrink-0" {...iconProps} />
      ) : (
        <TrendingDown className="h-3.5 w-3.5 shrink-0" {...iconProps} />
      )}
      <span className="font-mono-nums whitespace-nowrap">{formatPrice(change, locale)}</span>
      <span className="font-mono-nums whitespace-nowrap">({formatPercent(percent, locale)})</span>
    </span>
  );
}
