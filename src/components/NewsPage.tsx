"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { supabase } from "@/lib/supabase";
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
  const enabled = settings.news_enabled && newsEnabled;

  useEffect(() => {
    setNews(initialNews);
  }, [initialNews]);

  useEffect(() => {
    const channel = supabase
      .channel("news_state_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "news_items_state" },
        () => {
          void refresh();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "platform_settings" },
        () => {
          void refresh();
        },
      )
      .subscribe();

    async function refresh() {
      try {
        const res = await fetch("/api/news", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { news?: MarketNewsItem[]; newsEnabled?: boolean };
        if (Array.isArray(data.news)) setNews(data.news);
      } catch {
        // silent
      }
    }

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">{tr("newsTitle")}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{tr("newsSubtitle")}</p>
      </div>

      {!enabled ? (
        <p className="mt-12 text-center text-sm text-slate-500 dark:text-slate-400">
          {tr("newsDisabled")}
        </p>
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
