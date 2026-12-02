"use client";

import Link from "next/link";
import { FileText, StickyNote } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { formatPrice, toLyd } from "@/lib/format";
import { normalizeSentiment } from "@/lib/notes";
import { sectorLabel } from "@/lib/sectors";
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

export function StockCard({ stock }: { stock: StockData }) {
  const { locale, settings, tr } = useApp();
  const quote = stock.quote;
  const lyd = toLyd(quote?.current, settings.usd_to_lyd);
  const displayName = locale === "ar" && stock.nameAr ? stock.nameAr : stock.name;

  const metrics = [
    { label: tr("open"), value: quote?.open },
    { label: tr("dayHigh"), value: quote?.high },
    { label: tr("dayLow"), value: quote?.low },
    { label: tr("previousClose"), value: quote?.previousClose },
  ];

  return (
    <Link
      href={`/stocks/${stock.symbol}`}
      className="surface-card group block rounded-2xl p-5 transition hover:border-[color-mix(in_srgb,var(--primary)_42%,var(--border))]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-md bg-[var(--surface-muted)] px-2 py-0.5 text-xs font-bold tracking-wide text-ink">
              {stock.symbol}
            </span>
            <span className="inline-flex rounded-md bg-[var(--primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--primary)]">
              {sectorLabel(stock.sector, locale)}
            </span>
          </div>
          <h3 className="mt-2 truncate text-base font-bold text-ink transition group-hover:text-[var(--primary)]">
            {displayName}
          </h3>
          {locale === "ar" && stock.nameAr ? (
            <p className="mt-0.5 truncate text-xs text-muted-ink">{stock.name}</p>
          ) : null}
        </div>
        <ChangeBadge change={quote?.change} percent={quote?.percentChange} locale={locale} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[var(--border)] py-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-muted-ink">{tr("priceUsd")}</p>
          <p className="mt-1 truncate text-xl font-bold font-mono-nums text-ink">
            ${formatPrice(quote?.current, locale)}
          </p>
        </div>
        <div className="min-w-0 text-end">
          <p className="text-[11px] font-medium text-muted-ink">{tr("priceLyd")}</p>
          <p className="mt-1 truncate text-base font-semibold font-mono-nums text-[var(--primary)]">
            {formatPrice(lyd, locale)}{" "}
            <span className="text-xs font-medium">{tr("exchangeSuffix")}</span>
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--border)] sm:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="bg-[var(--surface)] px-2.5 py-2.5">
            <p className="text-[10px] font-medium text-muted-ink">{metric.label}</p>
            <p className="mt-1 text-xs font-semibold font-mono-nums text-ink">
              ${formatPrice(metric.value, locale)}
            </p>
          </div>
        ))}
      </div>

      {stock.notesCount > 0 || stock.notePreviews.length > 0 ? (
        <div className="mt-4 space-y-2 rounded-xl border border-[color-mix(in_srgb,var(--secondary)_22%,var(--border))] bg-[var(--secondary-soft)] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--secondary)]">
            <StickyNote className="h-3.5 w-3.5" {...iconProps} />
            {tr("notesPreview")}
            {stock.notesCount > 0 ? ` · ${stock.notesCount}` : null}
          </div>
          {stock.notePreviews.map((preview) => (
            <div key={preview.id} className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wide text-[var(--secondary)]">
                  <FileText className="h-3 w-3" {...iconProps} />
                  {sentimentLabel(preview.sentiment, tr)}
                </span>
                {preview.target_price != null ? (
                  <span className="text-[10px] font-semibold font-mono-nums text-muted-ink">
                    {tr("targetPrice")}: ${formatPrice(preview.target_price, locale)}
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-ink">
                {preview.title ? `${preview.title}: ` : ""}
                {preview.snippet}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </Link>
  );
}
