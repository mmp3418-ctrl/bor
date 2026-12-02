"use client";

import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import type { MarketNewsItem } from "@/lib/types";
import { NewsCard } from "./NewsCard";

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
  const enabled = settings.news_enabled && remoteEnabled;

  useEffect(() => {
    setNews(initialNews);
    setRemoteEnabled(newsEnabled);
  }, [initialNews, newsEnabled]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/news", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { news?: MarketNewsItem[]; newsEnabled?: boolean };
      if (Array.isArray(data.news)) setNews(data.news);
      if (typeof data.newsEnabled === "boolean") setRemoteEnabled(data.newsEnabled);
    } catch {
      // silent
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">{tr("newsTitle")}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{tr("newsSubtitle")}</p>
      </div>

      {!enabled ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center dark:border-slate-700 dark:bg-slate-900/50">
          <p className="text-sm text-slate-500 dark:text-slate-400">{tr("newsDisabled")}</p>
        </div>
      ) : news.length === 0 ? (
        <p className="mt-12 text-center text-sm text-slate-500 dark:text-slate-400">{tr("newsEmpty")}</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {news.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
