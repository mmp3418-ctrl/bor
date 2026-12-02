"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  LineChart,
  Newspaper,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MotionListItem, MotionSection } from "@/components/ui/motion";
import { useApp } from "@/context/AppProviders";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import type { StockData } from "@/lib/types";
import { DataErrorBanner } from "./DataErrorBanner";
import { StockCard } from "./StockCard";
import { StockCardSkeleton } from "./ui/Skeleton";

const iconProps = { strokeWidth: 1.75, absoluteStrokeWidth: true as const };

function pickFeatured(stocks: StockData[]): StockData[] {
  return [...stocks]
    .sort(
      (a, b) =>
        Math.abs(b.quote?.percentChange ?? 0) - Math.abs(a.quote?.percentChange ?? 0),
    )
    .slice(0, 4);
}

function stocksSignature(stocks: StockData[]): string {
  return stocks
    .map(
      (s) =>
        `${s.symbol}:${s.quote?.current ?? ""}:${s.quote?.percentChange ?? ""}:${s.notesCount}`,
    )
    .join("|");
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
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setMovers(featured);
    setLoadError(initialError ? tr("dataErrorGeneric") : null);
  }, [featured, initialError, tr]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/stocks", { cache: "no-store" });
      const data = (await res.json()) as { stocks?: StockData[]; error?: string | null };
      if (Array.isArray(data.stocks)) {
        const next = pickFeatured(data.stocks);
        setMovers((prev) => (stocksSignature(prev) === stocksSignature(next) ? prev : next));
      }
      if (!res.ok || data.error) {
        setLoadError(tr("dataErrorGeneric"));
        if (data.error) console.error("[home refresh]", data.error);
        return;
      }
      setLoadError(null);
    } catch (err) {
      console.error("[home refresh]", err);
      setLoadError(tr("dataErrorGeneric"));
    } finally {
      setRefreshing(false);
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
    { title: tr("feature1Title"), desc: tr("feature1Desc"), icon: LineChart },
    { title: tr("feature2Title"), desc: tr("feature2Desc"), icon: BarChart3 },
    { title: tr("feature3Title"), desc: tr("feature3Desc"), icon: Newspaper },
  ];

  return (
    <div className="overflow-x-clip">
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_color-mix(in_srgb,var(--primary)_12%,transparent),_transparent_58%),radial-gradient(ellipse_at_bottom_right,_color-mix(in_srgb,var(--secondary)_8%,transparent),_transparent_48%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <MotionSection className="min-w-0 max-w-3xl">
            <p className="mb-3 inline-flex max-w-full items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" {...iconProps} />
              <span className="min-w-0 truncate">{settings.platform_name}</span>
            </p>
            <h1 className="break-words text-3xl font-extrabold leading-tight tracking-tight text-[#0F172A] dark:text-[#F1F5F9] sm:text-4xl lg:text-5xl">
              {tr("heroTitle")}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#475569] dark:text-[#94A3B8] sm:text-lg">
              {tr("heroSubtitle")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/stocks">
                  {tr("ctaStocks")}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" {...iconProps} />
                </Link>
              </Button>
              {settings.news_enabled ? (
                <Button asChild variant="secondary" size="lg">
                  <Link href="/news">{tr("ctaNews")}</Link>
                </Button>
              ) : null}
            </div>
          </MotionSection>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
          {tr("featuresTitle")}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <MotionListItem key={feature.title}>
                <Card variant="solid" padding="lg" className="h-full">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" {...iconProps} />
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                    {feature.desc}
                  </p>
                </Card>
              </MotionListItem>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex min-w-0 items-end justify-between gap-3">
          <h2 className="min-w-0 text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            {tr("moversTitle")}
          </h2>
          <Link
            href="/stocks"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--primary)] hover:opacity-80"
          >
            {tr("viewAllStocks")}
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" {...iconProps} />
          </Link>
        </div>

        <div className="mb-5">
          <DataErrorBanner message={loadError} onRetry={() => void refresh()} />
        </div>

        {loadError && movers.length === 0 ? null : refreshing && movers.length === 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="min-w-0">
                <StockCardSkeleton />
              </div>
            ))}
          </div>
        ) : movers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] px-6 py-12 text-center">
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{tr("emptyActiveStocks")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {movers.slice(0, 4).map((stock) => (
              <MotionListItem key={stock.symbol}>
                <StockCard stock={stock} />
              </MotionListItem>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
