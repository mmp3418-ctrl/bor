"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatPercent, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/types";

const iconProps = { strokeWidth: 1.75, absoluteStrokeWidth: true as const };

export function ChangeBadge({
  change,
  percent,
  locale,
  className,
}: {
  change: number | null | undefined;
  percent: number | null | undefined;
  locale: Locale;
  className?: string;
}) {
  const value = percent ?? 0;
  const positive = value >= 0;
  return (
    <Badge
      dir="ltr"
      variant={positive ? "success" : "danger"}
      className={cn("shrink-0 gap-1 px-2 py-1 text-xs tabular-nums", className)}
    >
      {positive ? (
        <TrendingUp className="h-3.5 w-3.5 shrink-0" {...iconProps} />
      ) : (
        <TrendingDown className="h-3.5 w-3.5 shrink-0" {...iconProps} />
      )}
      <span className="font-mono-nums whitespace-nowrap">{formatPrice(change, locale)}</span>
      <span className="font-mono-nums whitespace-nowrap">({formatPercent(percent, locale)})</span>
    </Badge>
  );
}
