"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { formatPrice, toLyd } from "@/lib/format";
import { sectorLabel } from "@/lib/sectors";
import { supabase } from "@/lib/supabase";
import type { StockData, StockNote } from "@/lib/types";
import { ChangeBadge } from "./ChangeBadge";
import { MetricCard } from "./MetricCard";

function noteBody(note: StockNote): string {
  return (
    note.content ||
    note.body ||
    note.note ||
    note.analysis ||
    note.prediction ||
    ""
  ).trim();
}

function noteLabel(
  note: StockNote,
  tr: (key: "prediction" | "insight" | "note") => string,
): string {
  const type = (note.note_type || note.type || "").toLowerCase();
  if (type.includes("predict")) return tr("prediction");
  if (type.includes("insight") || type.includes("analys")) return tr("insight");
  if (note.prediction && !note.content && !note.body && !note.note) return tr("prediction");
  return tr("note");
}

export function StockDetailPage({
  symbol,
  initialStock,
  initialNotes,
}: {
  symbol: string;
  initialStock: StockData | null;
  initialNotes: StockNote[];
}) {
  const { locale, settings, tr } = useApp();
  const [stock, setStock] = useState(initialStock);
  const [notes, setNotes] = useState(initialNotes);

  useEffect(() => {
    setStock(initialStock);
    setNotes(initialNotes);
  }, [initialStock, initialNotes]);

  useEffect(() => {
    const channel = supabase
      .channel(`stock_notes_${symbol}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "stock_notes" },
        () => {
          void refresh();
        },
      )
      .subscribe();

    async function refresh() {
      try {
        const res = await fetch(`/api/stocks/${encodeURIComponent(symbol)}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { stock?: StockData | null; notes?: StockNote[] };
        if (data.stock) setStock(data.stock);
        if (Array.isArray(data.notes)) setNotes(data.notes);
      } catch {
        // silent
      }
    }

    return () => {
      supabase.removeChannel(channel);
    };
  }, [symbol]);

  if (!stock) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-slate-600 dark:text-slate-300">{tr("stockNotFound")}</p>
        <Link href="/stocks" className="mt-4 inline-block text-sm font-semibold text-teal-700 dark:text-teal-300">
          {tr("backToStocks")}
        </Link>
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

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label={tr("open")} value={`$${formatPrice(quote?.open, locale)}`} />
        <MetricCard label={tr("dayHigh")} value={`$${formatPrice(quote?.high, locale)}`} />
        <MetricCard label={tr("dayLow")} value={`$${formatPrice(quote?.low, locale)}`} />
        <MetricCard
          label={tr("previousClose")}
          value={`$${formatPrice(quote?.previousClose, locale)}`}
        />
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{tr("notesTitle")}</h2>
        {notes.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
            {tr("notesEmpty")}
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {notes.map((note) => {
              const body = noteBody(note);
              return (
                <article
                  key={String(note.id)}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-bold text-orange-700 dark:bg-orange-950/40 dark:text-orange-300">
                      {noteLabel(note, tr)}
                    </span>
                    {note.author && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">{note.author}</span>
                    )}
                    {note.created_at && (
                      <span className="text-xs tabular-nums text-slate-400">
                        {new Date(note.created_at).toLocaleString(locale === "ar" ? "ar-LY" : "en-US")}
                      </span>
                    )}
                  </div>
                  {note.title && (
                    <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{note.title}</h3>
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
  );
}
