"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { formatPrice, toLyd } from "@/lib/format";
import { noteBody, normalizeSentiment } from "@/lib/notes";
import { sectorLabel } from "@/lib/sectors";
import type { StockData, StockNote } from "@/lib/types";
import { ChangeBadge } from "./ChangeBadge";
import { DataErrorBanner } from "./DataErrorBanner";
import { MetricCard } from "./MetricCard";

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

export function StockDetailPage({
  symbol,
  initialStock,
  initialNotes,
  initialError = null,
}: {
  symbol: string;
  initialStock: StockData | null;
  initialNotes: StockNote[];
  initialError?: string | null;
}) {
  const { locale, settings, tr } = useApp();
  const [stock, setStock] = useState(initialStock);
  const [notes, setNotes] = useState(initialNotes);
  const [loadError, setLoadError] = useState<string | null>(initialError);

  useEffect(() => {
    setStock(initialStock);
    setNotes(initialNotes);
    setLoadError(initialError ? tr("dataErrorGeneric") : null);
  }, [initialStock, initialNotes, initialError, tr]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/stocks/${encodeURIComponent(symbol)}`, { cache: "no-store" });
      const data = (await res.json()) as {
        stock?: StockData | null;
        notes?: StockNote[];
        error?: string | null;
      };
      if (data.stock !== undefined) setStock(data.stock);
      if (Array.isArray(data.notes)) {
        setNotes(
          data.notes.filter(
            (note) => String(note.symbol || "").trim().toUpperCase() === symbol.toUpperCase(),
          ),
        );
      }
      if (!res.ok || data.error) {
        setLoadError(tr("dataErrorGeneric"));
        if (data.error) console.error("[stock detail refresh]", data.error);
        return;
      }
      setLoadError(null);
    } catch (err) {
      console.error("[stock detail refresh]", err);
      setLoadError(tr("dataErrorGeneric"));
    }
  }, [symbol, tr]);

  useRealtimeRefresh({
    channelName: `stock_detail_${symbol}`,
    tables: ["stock_notes", "stocks", "platform_settings", "news_items_state"],
    onRefresh: refresh,
    intervalMs: 20000,
    refreshOnFocus: true,
  });

  if (!stock) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <DataErrorBanner message={loadError ? tr("dataErrorGeneric") : null} onRetry={() => void refresh()} />
        {!loadError ? (
          <p className="mt-6 text-center text-slate-600 dark:text-slate-300">{tr("stockNotFound")}</p>
        ) : null}
        <div className="mt-4 text-center">
          <Link
            href="/stocks"
            className="inline-block text-sm font-semibold text-teal-700 dark:text-teal-300"
          >
            {tr("backToStocks")}
          </Link>
        </div>
      </div>
    );
  }

  const quote = stock.quote;
  const lyd = toLyd(quote?.current, settings.usd_to_lyd);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/stocks" className="text-sm font-semibold text-teal-700 dark:text-teal-300">
        ← {tr("backToStocks")}
      </Link>

      <div className="mt-4">
        <DataErrorBanner message={loadError ? tr("dataErrorGeneric") : null} onRetry={() => void refresh()} />
      </div>

      <div className="mt-6 rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-teal-50/40 p-6 dark:border-slate-800 dark:from-slate-900 dark:to-teal-950/20 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-md bg-slate-900 px-2.5 py-1 text-xs font-bold tracking-wide text-white dark:bg-teal-700">
                {stock.symbol}
              </span>
              <span className="inline-flex rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
                {sectorLabel(stock.sector, locale)}
              </span>
              {notes.length > 0 ? (
                <span className="inline-flex rounded-md bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">
                  {tr("notesPreview")} · {notes.length}
                </span>
              ) : null}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
              {locale === "ar" && stock.nameAr ? stock.nameAr : stock.name}
            </h1>
            {locale === "ar" && stock.nameAr ? (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{stock.name}</p>
            ) : null}
          </div>
          <div className="text-end">
            <p className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              ${formatPrice(quote?.current, locale)}
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums text-teal-700 dark:text-teal-300">
              {formatPrice(lyd, locale)} {tr("exchangeSuffix")}
            </p>
            <div className="mt-3">
              <ChangeBadge change={quote?.change} percent={quote?.percentChange} locale={locale} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="grid grid-cols-2 gap-4 lg:col-span-2 lg:grid-cols-1">
          <MetricCard label={tr("open")} value={`$${formatPrice(quote?.open, locale)}`} />
          <MetricCard label={tr("dayHigh")} value={`$${formatPrice(quote?.high, locale)}`} />
          <MetricCard label={tr("dayLow")} value={`$${formatPrice(quote?.low, locale)}`} />
          <MetricCard
            label={tr("previousClose")}
            value={`$${formatPrice(quote?.previousClose, locale)}`}
          />
        </div>

        <section className="lg:col-span-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{tr("notesTitle")}</h2>
          {notes.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
              {tr("notesEmpty")}
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {notes.map((note) => {
                const body = noteBody(note);
                const targetLyd =
                  note.target_price != null
                    ? toLyd(note.target_price, settings.usd_to_lyd)
                    : null;
                return (
                  <article
                    key={String(note.id)}
                    className="rounded-2xl border border-orange-200/60 bg-gradient-to-br from-white to-orange-50/40 p-5 dark:border-orange-500/20 dark:from-slate-900 dark:to-orange-950/20"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-bold text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">
                        {sentimentLabel(note.sentiment, tr)}
                      </span>
                      {note.target_price != null ? (
                        <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-teal-700 dark:bg-teal-950/40 dark:text-teal-300">
                          {tr("targetPrice")}: ${formatPrice(note.target_price, locale)}
                          {targetLyd != null
                            ? ` · ${formatPrice(targetLyd, locale)} ${tr("exchangeSuffix")}`
                            : ""}
                        </span>
                      ) : null}
                      {note.created_at && (
                        <span className="text-xs tabular-nums text-slate-400">
                          {new Date(note.created_at).toLocaleString(
                            locale === "ar" ? "ar-LY" : "en-US",
                          )}
                        </span>
                      )}
                    </div>
                    {note.title && (
                      <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                        {note.title}
                      </h3>
                    )}
                    {body && (
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {body}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
