"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import type { StockData } from "@/lib/types";
import { DataErrorBanner } from "./DataErrorBanner";
import { StockCard } from "./StockCard";

function pickFeatured(stocks: StockData[]): StockData[] {
  return [...stocks]
    .sort(
      (a, b) =>
        Math.abs(b.quote?.percentChange ?? 0) - Math.abs(a.quote?.percentChange ?? 0),
    )
    .slice(0, 4);
}

export function HomePage({
  featured,
  initialError = null,
}: {
  featured: StockData[];
  initialError?: string | null;
}) {
  const { tr, settings } = useApp();
  const [movers, setMovers] = useState(featured);
  const [loadError, setLoadError] = useState<string | null>(initialError);

  useEffect(() => {
    setMovers(featured);
    setLoadError(initialError ? tr("dataErrorGeneric") : null);
  }, [featured, initialError, tr]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/stocks", { cache: "no-store" });
      const data = (await res.json()) as { stocks?: StockData[]; error?: string | null };
      if (Array.isArray(data.stocks)) setMovers(pickFeatured(data.stocks));
      if (!res.ok || data.error) {
        setLoadError(tr("dataErrorGeneric"));
        if (data.error) console.error("[home refresh]", data.error);
        return;
      }
      setLoadError(null);
    } catch (err) {
      console.error("[home refresh]", err);
      setLoadError(tr("dataErrorGeneric"));
    }
  }, [tr]);

  useRealtimeRefresh({
    channelName: "home_stocks_realtime",
    tables: ["stocks", "stock_notes", "platform_settings", "news_items_state"],
    onRefresh: refresh,
    intervalMs: 20000,
    refreshOnFocus: true,
  });

  const features = [
    { title: tr("feature1Title"), desc: tr("feature1Desc") },
    { title: tr("feature2Title"), desc: tr("feature2Desc") },
    { title: tr("feature3Title"), desc: tr("feature3Desc") },
  ];

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(20,184,166,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(249,115,22,0.12),_transparent_45%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(13,148,136,0.22),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(234,88,12,0.14),_transparent_45%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
              {tr("heroTitle")}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              {tr("heroSubtitle")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/stocks"
                className="inline-flex items-center justify-center rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white shadow-sm shadow-teal-600/30 transition hover:bg-teal-500"
              >
                {tr("ctaStocks")}
              </Link>
              {settings.news_enabled ? (
                <Link
                  href="/news"
                  className="inline-flex items-center justify-center rounded-xl border border-orange-300 bg-orange-50 px-5 py-3 text-sm font-bold text-orange-700 transition hover:bg-orange-100 dark:border-orange-500/40 dark:bg-orange-950/40 dark:text-orange-300 dark:hover:bg-orange-950/70"
                >
                  {tr("ctaNews")}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{tr("featuresTitle")}</h2>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-4 h-1.5 w-12 rounded-full bg-gradient-to-r from-teal-500 to-orange-500" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{tr("moversTitle")}</h2>
          <Link
            href="/stocks"
            className="text-sm font-semibold text-teal-700 hover:text-teal-600 dark:text-teal-300"
          >
            {tr("viewAllStocks")}
          </Link>
        </div>

        <div className="mb-5">
          <DataErrorBanner message={loadError} onRetry={() => void refresh()} />
        </div>

        {loadError && movers.length === 0 ? null : movers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/50">
            <p className="text-sm text-slate-500 dark:text-slate-400">{tr("emptyActiveStocks")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {movers.slice(0, 4).map((stock) => (
              <StockCard key={stock.symbol} stock={stock} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
