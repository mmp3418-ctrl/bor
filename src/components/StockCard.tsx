"use client";

import Link from "next/link";
import { FileText, StickyNote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useApp } from "@/context/AppProviders";
import { formatPrice, toLyd } from "@/lib/format";
import { normalizeSentiment } from "@/lib/notes";
import { sectorLabel } from "@/lib/sectors";
import { cn } from "@/lib/utils";
import type { StockData } from "@/lib/types";
import { ChangeBadge } from "./ChangeBadge";

const iconProps = { strokeWidth: 1.75, absoluteStrokeWidth: true as const };

function sentimentLabel(
  sentiment: string | null,
  tr: (key: "sentimentBullish" | "sentimentBearish" | "sentimentNeutral" | "note") => string,
): string {
  const s = normalizeSentiment(sentiment);
  if (s.includes("bull") || s.includes("positive") || s.includes("إيجاب")) return tr("sentimentBullish");
  if (s.includes("bear") || s.includes("negative") || s.includes("سلب")) return tr("sentimentBearish");
  if (s.includes("neutral") || s.includes("محايد")) return tr("sentimentNeutral");
  return sentiment?.trim() || tr("note");
}

export function StockCard({ stock, className }: { stock: StockData; className?: string }) {
  const { locale, settings, tr } = useApp();
  const quote = stock.quote;
  const lyd = toLyd(quote?.current, settings.usd_to_lyd);
  const hasArabicName = Boolean(locale === "ar" && stock.nameAr);
  const displayName = hasArabicName ? stock.nameAr! : stock.name;

  const metrics = [
    { label: tr("open"), value: quote?.open },
    { label: tr("dayHigh"), value: quote?.high },
    { label: tr("dayLow"), value: quote?.low },
    { label: tr("previousClose"), value: quote?.previousClose },
  ];

  return (
    <Card
      variant="solid"
      padding="md"
      className={cn(
        "group transition hover:border-[color-mix(in_srgb,var(--primary)_42%,var(--border))]",
        className,
      )}
    >
      <Link href={`/stocks/${stock.symbol}`} className="block min-w-0 focus:outline-none">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Badge
                dir="ltr"
                variant="default"
                className="max-w-[7rem] truncate text-start text-xs font-bold tracking-wide"
              >
                {stock.symbol}
              </Badge>
              <Badge variant="primary" className="max-w-full truncate">
                {sectorLabel(stock.sector, locale)}
              </Badge>
            </div>
            <h3
              dir={hasArabicName ? "rtl" : "ltr"}
              className="block min-w-0 truncate text-start text-base font-bold text-[#0F172A] transition group-hover:text-[var(--primary)] dark:text-[#F1F5F9]"
            >
              {displayName}
            </h3>
            {hasArabicName ? (
              <span
                dir="ltr"
                className="block min-w-0 truncate text-start text-xs text-[#475569] dark:text-[#94A3B8]"
              >
                {stock.name}
              </span>
            ) : null}
          </div>
          <ChangeBadge change={quote?.change} percent={quote?.percentChange} locale={locale} />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4">
          <div className="min-w-0 space-y-1.5">
            <p className="text-[11px] font-medium text-[#475569] dark:text-[#94A3B8]">
              {tr("priceUsd")}
            </p>
            <p
              dir="ltr"
              className="block truncate text-start text-xl font-bold font-mono-nums tabular-nums text-[#0F172A] dark:text-[#F1F5F9]"
            >
              ${formatPrice(quote?.current, locale)}
            </p>
          </div>
          <div className="min-w-0 space-y-1.5 text-end">
            <p className="text-[11px] font-medium text-[#475569] dark:text-[#94A3B8]">
              {tr("priceLyd")}
            </p>
            <p
              dir="ltr"
              className="block truncate text-start text-base font-semibold font-mono-nums tabular-nums text-[var(--primary)] sm:text-end"
            >
              {formatPrice(lyd, locale)}{" "}
              <span className="text-xs font-medium">{tr("exchangeSuffix")}</span>
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4 sm:grid-cols-4">
          {metrics.map((metric) => (
            <div key={metric.label} className="min-w-0">
              <p className="truncate text-[10px] font-medium text-[#475569] dark:text-[#94A3B8]">
                {metric.label}
              </p>
              <p
                dir="ltr"
                className="mt-1 block truncate text-start text-xs font-semibold font-mono-nums tabular-nums text-[#0F172A] dark:text-[#F1F5F9]"
              >
                ${formatPrice(metric.value, locale)}
              </p>
            </div>
          ))}
        </div>

        {stock.notesCount > 0 || stock.notePreviews.length > 0 ? (
          <div className="mt-4 min-w-0 space-y-2 rounded-xl border border-[color-mix(in_srgb,var(--secondary)_22%,var(--border))] bg-[var(--secondary-soft)] p-3">
            <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold text-[var(--secondary)]">
              <StickyNote className="h-3.5 w-3.5 shrink-0" {...iconProps} />
              <span className="truncate">
                {tr("notesPreview")}
                {stock.notesCount > 0 ? ` · ${stock.notesCount}` : null}
              </span>
            </div>
            {stock.notePreviews.map((preview) => (
              <div key={preview.id} className="min-w-0">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="inline-flex min-w-0 items-center gap-1 text-[10px] font-bold tracking-wide text-[var(--secondary)]">
                    <FileText className="h-3 w-3 shrink-0" {...iconProps} />
                    <span className="truncate">{sentimentLabel(preview.sentiment, tr)}</span>
                  </span>
                  {preview.target_price != null ? (
                    <span
                      dir="ltr"
                      className="text-[10px] font-semibold font-mono-nums tabular-nums text-[#475569] dark:text-[#94A3B8]"
                    >
                      {tr("targetPrice")}: ${formatPrice(preview.target_price, locale)}
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 line-clamp-2 break-words text-xs leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
                  {preview.title ? `${preview.title}: ` : ""}
                  {preview.snippet}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </Link>
    </Card>
  );
}
