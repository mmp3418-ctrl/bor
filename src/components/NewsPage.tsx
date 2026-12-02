"use client";

import { useCallback, useEffect, useState } from "react";
import { Newspaper } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import type { MarketNewsItem } from "@/lib/types";
import { NewsCard } from "./NewsCard";
import { NewsCardSkeleton } from "./ui/Skeleton";

const iconProps = { strokeWidth: 1.75, absoluteStrokeWidth: true as const };

function newsSignature(items: MarketNewsItem[]): string {
  return items.map((n) => `${n.id}:${n.datetime}:${n.headline}`).join("|");
}

export function NewsPage({
  initialNews,
  newsEnabled,
}: {
  initialNews: MarketNewsItem[];
  newsEnabled: boolean;
}) {
  const { tr, settings } = useApp();
  const [news, setNews] = useState(initialNews);
  const [remoteEnabled, setRemoteEnabled] = useState(newsEnabled);
  const [loading, setLoading] = useState(false);
  const enabled = settings.news_enabled && remoteEnabled;

  useEffect(() => {
    setNews(initialNews);
    setRemoteEnabled(newsEnabled);
  }, [initialNews, newsEnabled]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/news", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { news?: MarketNewsItem[]; newsEnabled?: boolean };
      if (Array.isArray(data.news)) {
        setNews((prev) =>
          newsSignature(prev) === newsSignature(data.news!) ? prev : data.news!,
        );
      }
      if (typeof data.newsEnabled === "boolean") setRemoteEnabled(data.newsEnabled);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useRealtimeRefresh({
    channelName: "news_state_realtime",
    tables: ["news_items_state", "platform_settings", "stocks", "stock_notes"],
    onRefresh: refresh,
    intervalMs: 20000,
    refreshOnFocus: true,
  });

  return (
    <div className="mx-auto max-w-7xl overflow-x-clip px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="min-w-0 max-w-2xl">
        <h1 className="inline-flex max-w-full items-center gap-2 text-3xl font-extrabold text-ink">
          <Newspaper className="h-7 w-7 shrink-0 text-[var(--primary)]" {...iconProps} />
          <span className="min-w-0 break-words">{tr("newsTitle")}</span>
        </h1>
        <p className="mt-2 text-sm text-muted-ink">{tr("newsSubtitle")}</p>
      </div>

      {!enabled ? (
        <div className="mt-12 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] px-6 py-10 text-center">
          <p className="text-sm text-muted-ink">{tr("newsDisabled")}</p>
        </div>
      ) : loading && news.length === 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="min-w-0">
              <NewsCardSkeleton />
            </div>
          ))}
        </div>
      ) : news.length === 0 ? (
        <p className="mt-12 text-center text-sm text-muted-ink">{tr("newsEmpty")}</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {news.map((item) => (
            <div key={item.id} className="min-w-0">
              <NewsCard item={item} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
