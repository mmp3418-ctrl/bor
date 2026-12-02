"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, StickyNote, Target } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { formatPrice, toLyd } from "@/lib/format";
import { noteBody, normalizeSentiment } from "@/lib/notes";
import { sectorLabel } from "@/lib/sectors";
import type { StockData, StockNote } from "@/lib/types";
import { ChangeBadge } from "./ChangeBadge";
import { DataErrorBanner } from "./DataErrorBanner";
import { MetricCard } from "./MetricCard";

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

function detailSignature(stock: StockData | null, notes: StockNote[]): string {
  const quotePart = stock
    ? `${stock.symbol}:${stock.quote?.current ?? ""}:${stock.quote?.percentChange ?? ""}`
    : "null";
  const notesPart = notes
    .map((n) => `${n.id}:${n.target_price ?? ""}:${n.sentiment ?? ""}:${n.title ?? ""}`)
    .join("|");
  return `${quotePart}::${notesPart}`;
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

      const nextNotes = Array.isArray(data.notes)
        ? data.notes.filter(
            (note) => String(note.symbol || "").trim().toUpperCase() === symbol.toUpperCase(),
          )
        : null;

      if (data.stock !== undefined) {
        setStock((prev) => {
          const next = data.stock ?? null;
          return detailSignature(prev, nextNotes ?? []) === detailSignature(next, nextNotes ?? [])
            ? prev
            : next;
        });
      }
      if (nextNotes) {
        setNotes((prev) =>
          detailSignature(null, prev) === detailSignature(null, nextNotes) ? prev : nextNotes,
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
      <div className="mx-auto max-w-3xl overflow-x-clip px-4 py-16 sm:px-6">
        <DataErrorBanner message={loadError ? tr("dataErrorGeneric") : null} onRetry={() => void refresh()} />
        {!loadError ? (
          <p className="mt-6 text-center text-muted-ink">{tr("stockNotFound")}</p>
        ) : null}
        <div className="mt-4 text-center">
          <Link
            href="/stocks"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" {...iconProps} />
            {tr("backToStocks")}
          </Link>
        </div>
      </div>
    );
  }

  const quote = stock.quote;
  const lyd = toLyd(quote?.current, settings.usd_to_lyd);
  const hasArabicName = Boolean(locale === "ar" && stock.nameAr);
  const displayName = hasArabicName ? stock.nameAr! : stock.name;

  return (
    <div className="mx-auto max-w-7xl overflow-x-clip px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/stocks"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" {...iconProps} />
        {tr("backToStocks")}
      </Link>

      <div className="mt-4">
        <DataErrorBanner message={loadError ? tr("dataErrorGeneric") : null} onRetry={() => void refresh()} />
      </div>

      <div className="relative z-10 mt-6 overflow-hidden rounded-3xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-soft)] dark:bg-[#111923] sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span
                dir="ltr"
                className="ltr-clip max-w-[8rem] rounded-md bg-[var(--primary)] px-2.5 py-1 text-xs font-bold tracking-wide text-white"
              >
                {stock.symbol}
              </span>
              <span className="inline-flex max-w-full truncate rounded-md bg-[var(--primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)]">
                {sectorLabel(stock.sector, locale)}
              </span>
              {notes.length > 0 ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[var(--secondary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--secondary)]">
                  <StickyNote className="h-3 w-3" {...iconProps} />
                  {tr("notesPreview")} · {notes.length}
                </span>
              ) : null}
            </div>
            <h1
              dir={hasArabicName ? "rtl" : "ltr"}
              className={`mt-3 break-words text-2xl font-extrabold text-ink sm:text-3xl ${
                hasArabicName ? "text-start" : "text-start"
              }`}
            >
              {displayName}
            </h1>
            {hasArabicName ? (
              <p dir="ltr" className="ltr-clip mt-1 text-sm text-muted-ink">
                {stock.name}
              </p>
            ) : null}
            <div className="mt-4">
              <ChangeBadge change={quote?.change} percent={quote?.percentChange} locale={locale} />
            </div>
          </div>

          <div className="w-full min-w-0 shrink-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:max-w-xs lg:w-72">
            <div className="min-w-0 space-y-1 py-2">
              <p className="text-[11px] font-medium text-muted-ink">{tr("priceUsd")}</p>
              <p dir="ltr" className="ltr-clip text-3xl font-extrabold font-mono-nums text-ink">
                ${formatPrice(quote?.current, locale)}
              </p>
            </div>
            <div className="mt-2 min-w-0 space-y-1 border-t border-[var(--border)] py-2">
              <p className="text-[11px] font-medium text-muted-ink">{tr("priceLyd")}</p>
              <p dir="ltr" className="ltr-clip text-lg font-semibold font-mono-nums text-[var(--primary)]">
                {formatPrice(lyd, locale)} {tr("exchangeSuffix")}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="min-w-0">
          <MetricCard label={tr("open")} value={`$${formatPrice(quote?.open, locale)}`} />
        </div>
        <div className="min-w-0">
          <MetricCard label={tr("dayHigh")} value={`$${formatPrice(quote?.high, locale)}`} />
        </div>
        <div className="min-w-0">
          <MetricCard label={tr("dayLow")} value={`$${formatPrice(quote?.low, locale)}`} />
        </div>
        <div className="min-w-0">
          <MetricCard
            label={tr("previousClose")}
            value={`$${formatPrice(quote?.previousClose, locale)}`}
          />
        </div>
      </div>

      <section className="mt-10 min-w-0">
        <h2 className="inline-flex max-w-full items-center gap-2 text-xl font-bold text-ink">
          <StickyNote className="h-5 w-5 shrink-0 text-[var(--secondary)]" {...iconProps} />
          <span className="min-w-0 truncate">{tr("notesTitle")}</span>
        </h2>
        {notes.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] px-5 py-8 text-sm text-muted-ink">
            {tr("notesEmpty")}
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {notes.map((note) => {
              const body = noteBody(note);
              const targetLyd =
                note.target_price != null ? toLyd(note.target_price, settings.usd_to_lyd) : null;
              return (
                <article key={String(note.id)} className="surface-card min-w-0 overflow-hidden rounded-2xl p-5">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[var(--secondary-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--secondary)]">
                      {sentimentLabel(note.sentiment, tr)}
                    </span>
                    {note.target_price != null ? (
                      <span
                        dir="ltr"
                        className="inline-flex max-w-full items-center gap-1 rounded-md bg-[var(--primary-soft)] px-2 py-0.5 text-[11px] font-semibold font-mono-nums text-[var(--primary)]"
                      >
                        <Target className="h-3 w-3 shrink-0" {...iconProps} />
                        <span className="truncate">
                          {tr("targetPrice")}: ${formatPrice(note.target_price, locale)}
                          {targetLyd != null
                            ? ` · ${formatPrice(targetLyd, locale)} ${tr("exchangeSuffix")}`
                            : ""}
                        </span>
                      </span>
                    ) : null}
                    {note.created_at && (
                      <span dir="ltr" className="text-xs font-mono-nums text-soft-ink">
                        {new Date(note.created_at).toLocaleString(
                          locale === "ar" ? "ar-LY" : "en-US",
                        )}
                      </span>
                    )}
                  </div>
                  {note.title && (
                    <h3 className="mt-3 break-words text-base font-bold text-ink">{note.title}</h3>
                  )}
                  {body && (
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-ink">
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
  );
}
