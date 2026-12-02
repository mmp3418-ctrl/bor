"use client";

import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { supabase } from "@/lib/supabase";
import type { StockData, StockFilter } from "@/lib/types";
import { StockCard } from "./StockCard";

export function StocksPage({ initialStocks }: { initialStocks: StockData[] }) {
  const { tr } = useApp();
  const [stocks, setStocks] = useState(initialStocks);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StockFilter>("all");

  useEffect(() => {
    setStocks(initialStocks);
  }, [initialStocks]);

  useEffect(() => {
    const channel = supabase
      .channel("stocks_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "stocks" }, () => {
        void refresh();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "stock_notes" }, () => {
        void refresh();
      })
      .subscribe();

    async function refresh() {
      try {
        const res = await fetch("/api/stocks", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { stocks?: StockData[] };
        if (Array.isArray(data.stocks)) setStocks(data.stocks);
      } catch {
        // silent
      }
    }

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stocks.filter((stock) => {
      const matchesQuery =
        !q ||
        stock.symbol.toLowerCase().includes(q) ||
        stock.name.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      const pct = stock.quote?.percentChange ?? 0;
      if (filter === "gainers") return pct > 0;
      if (filter === "losers") return pct < 0;
      return true;
    });
  }, [stocks, query, filter]);

  const filters: { key: StockFilter; label: string }[] = [
    { key: "all", label: tr("filterAll") },
    { key: "gainers", label: tr("filterGainers") },
    { key: "losers", label: tr("filterLosers") },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">{tr("stocksTitle")}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{tr("stocksSubtitle")}</p>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tr("searchPlaceholder")}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-teal-500 dark:focus:ring-teal-900 sm:max-w-md"
        />
        <div className="flex gap-2">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                filter === item.key
                  ? "bg-teal-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-12 text-center text-sm text-slate-500 dark:text-slate-400">{tr("noStocks")}</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((stock) => (
            <StockCard key={stock.symbol} stock={stock} />
          ))}
        </div>
      )}
    </div>
  );
}
