"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";
import { formatPrice, toLyd } from "@/lib/format";
import type { StockData } from "@/lib/types";
import { ChangeBadge } from "./ChangeBadge";

export function StockCard({ stock }: { stock: StockData }) {
  const { locale, settings, tr } = useApp();
  const quote = stock.quote;
  const lyd = toLyd(quote?.current, settings.usd_to_lyd);

  return (
    <Link
      href={`/stocks/${stock.symbol}`}
      className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-600"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold text-slate-900 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
            {stock.name}
          </h3>
          <span className="mt-1 inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {stock.symbol}
          </span>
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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <ChangeBadge change={quote?.change} percent={quote?.percentChange} locale={locale} />
        <div className="flex gap-3 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
          <span>
            {tr("dayHigh")}: ${formatPrice(quote?.high, locale)}
          </span>
          <span>
            {tr("dayLow")}: ${formatPrice(quote?.low, locale)}
          </span>
        </div>
      </div>
    </Link>
  );
}
