"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";
import { formatPrice, toLyd } from "@/lib/format";
import { normalizeSentiment } from "@/lib/notes";
import { sectorLabel } from "@/lib/sectors";
import type { StockData } from "@/lib/types";
import { ChangeBadge } from "./ChangeBadge";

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

  const metrics = [
    { label: tr("open"), value: quote?.open },
    { label: tr("dayHigh"), value: quote?.high },
    { label: tr("dayLow"), value: quote?.low },
    { label: tr("previousClose"), value: quote?.previousClose },
  ];

  return (
    <Link
      href={`/stocks/${stock.symbol}`}
      className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-600"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
            {locale === "ar" && stock.nameAr ? stock.nameAr : stock.name}
          </h3>
          {locale === "ar" && stock.nameAr ? (
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{stock.name}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {stock.symbol}
            </span>
            <span className="inline-flex rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
              {sectorLabel(stock.sector, locale)}
            </span>
          </div>
        </div>
        {stock.notesCount > 0 && (
          <span className="shrink-0 rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">
            {tr("notesPreview")} · {stock.notesCount}
          </span>
        )}
      </div>

      <div className="mt-5 space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">{tr("priceUsd")}</span>
          <span className="text-lg font-bold tabular-nums text-slate-900 dark:text-white">
            ${formatPrice(quote?.current, locale)}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">{tr("priceLyd")}</span>
          <span className="text-sm font-semibold tabular-nums text-teal-700 dark:text-teal-300">
            {formatPrice(lyd, locale)} {tr("exchangeSuffix")}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <ChangeBadge change={quote?.change} percent={quote?.percentChange} locale={locale} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl bg-slate-50 px-2.5 py-2 dark:bg-slate-800/70"
          >
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">{metric.label}</p>
            <p className="mt-1 text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-100">
              ${formatPrice(metric.value, locale)}
            </p>
          </div>
        ))}
      </div>

      {stock.notePreviews.length > 0 ? (
        <div className="mt-4 space-y-2 rounded-xl border border-orange-200/70 bg-orange-50/70 p-3 dark:border-orange-500/20 dark:bg-orange-950/20">
          {stock.notePreviews.map((preview) => (
            <div key={preview.id} className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold tracking-wide text-orange-700 dark:text-orange-300">
                  {sentimentLabel(preview.sentiment, tr)}
                </span>
                {preview.target_price != null ? (
                  <span className="text-[10px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                    {tr("targetPrice")}: ${formatPrice(preview.target_price, locale)}
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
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
