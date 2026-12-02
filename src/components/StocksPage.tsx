"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { SECTOR_KEYS } from "@/lib/constants";
import { sectorLabel } from "@/lib/sectors";
import type { StockData, StockFilter, StockSector, StockSort } from "@/lib/types";
import { DataErrorBanner } from "./DataErrorBanner";
import { StockCard } from "./StockCard";

export function StocksPage({
  initialStocks,
  initialError = null,
}: {
  initialStocks: StockData[];
  initialError?: string | null;
}) {
  const { tr, locale } = useApp();
  const [stocks, setStocks] = useState(initialStocks);
  const [loadError, setLoadError] = useState<string | null>(initialError);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StockFilter>("all");
  const [sector, setSector] = useState<StockSector | "all">("all");
  const [sort, setSort] = useState<StockSort>("default");

  useEffect(() => {
    setStocks(initialStocks);
    setLoadError(initialError ? tr("dataErrorGeneric") : null);
  }, [initialStocks, initialError, tr]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/stocks", { cache: "no-store" });
      const data = (await res.json()) as { stocks?: StockData[]; error?: string | null };
      if (Array.isArray(data.stocks)) setStocks(data.stocks);
      if (!res.ok || data.error) {
        setLoadError(tr("dataErrorGeneric"));
        if (data.error) console.error("[stocks refresh]", data.error);
        return;
      }
      setLoadError(null);
    } catch (err) {
      console.error("[stocks refresh]", err);
      setLoadError(tr("dataErrorGeneric"));
    }
  }, [tr]);

  useRealtimeRefresh({
    channelName: "stocks_realtime",
    tables: ["stocks", "stock_notes", "platform_settings", "news_items_state"],
    onRefresh: refresh,
    intervalMs: 20000,
    refreshOnFocus: true,
  });

  const filters: { key: StockFilter; label: string }[] = [
    { key: "all", label: tr("filterAll") },
    { key: "gainers", label: tr("filterGainers") },
    { key: "losers", label: tr("filterLosers") },
    { key: "notes", label: tr("filterNotes") },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = stocks.filter((stock) => {
      const sectorTextAr = sectorLabel(stock.sector, "ar").toLowerCase();
      const sectorTextEn = sectorLabel(stock.sector, "en").toLowerCase();
      const matchesQuery =
        !q ||
        stock.symbol.toLowerCase().includes(q) ||
        stock.name.toLowerCase().includes(q) ||
        (stock.nameAr || "").toLowerCase().includes(q) ||
        sectorTextAr.includes(q) ||
        sectorTextEn.includes(q) ||
        (stock.profile?.industry || "").toLowerCase().includes(q);

      if (!matchesQuery) return false;

      if (sector !== "all" && stock.sector !== sector) return false;

      const pct = stock.quote?.percentChange ?? 0;
      if (filter === "gainers") return pct > 0;
      if (filter === "losers") return pct < 0;
      if (filter === "notes") return stock.notesCount > 0;
      return true;
    });

    list = [...list];
    if (sort === "price_desc") {
      list.sort((a, b) => (b.quote?.current ?? 0) - (a.quote?.current ?? 0));
    } else if (sort === "gainers") {
      list.sort((a, b) => (b.quote?.percentChange ?? 0) - (a.quote?.percentChange ?? 0));
    } else if (sort === "losers") {
      list.sort((a, b) => (a.quote?.percentChange ?? 0) - (b.quote?.percentChange ?? 0));
    } else {
      list.sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.symbol.localeCompare(b.symbol),
      );
    }

    return list;
  }, [stocks, query, filter, sector, sort]);

  const filtersActive =
    query.trim().length > 0 || filter !== "all" || sector !== "all" || sort !== "default";

  function resetFilters() {
    setQuery("");
    setFilter("all");
    setSector("all");
    setSort("default");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">{tr("stocksTitle")}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{tr("stocksSubtitle")}</p>
      </div>

      <div className="mt-6">
        <DataErrorBanner message={loadError} onRetry={() => void refresh()} />
      </div>

      <div className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-900/70 sm:p-5">
        <div className="relative">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr("searchPlaceholder")}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pe-10 ps-4 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-teal-500 dark:focus:ring-teal-900"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={tr("clearSearch")}
              className="absolute end-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              ×
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`rounded-full px-3 py-2 text-xs font-bold transition ${
                filter === item.key
                  ? "bg-teal-600 text-white shadow-sm shadow-teal-600/30"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            {tr("sector")}
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value as StockSector | "all")}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {SECTOR_KEYS.map((key) => (
                <option key={key} value={key}>
                  {sectorLabel(key, locale)}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            {tr("sortLabel")}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as StockSort)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="default">{tr("sortDefault")}</option>
              <option value="price_desc">{tr("sortPriceDesc")}</option>
              <option value="gainers">{tr("sortGainers")}</option>
              <option value="losers">{tr("sortLosers")}</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm tabular-nums text-slate-600 dark:text-slate-300">
            {tr("resultsShowing")}{" "}
            <span className="font-bold text-teal-700 dark:text-teal-300">{filtered.length}</span>{" "}
            {tr("resultsOf")}{" "}
            <span className="font-bold">{stocks.length}</span> {tr("resultsStocks")}
          </p>
          {filtersActive ? (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700 transition hover:bg-orange-100 dark:border-orange-500/30 dark:bg-orange-950/40 dark:text-orange-300"
            >
              {tr("resetFilters")}
            </button>
          ) : null}
        </div>
      </div>

      {loadError && stocks.length === 0 ? null : stocks.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/50">
          <p className="text-sm text-slate-500 dark:text-slate-400">{tr("emptyActiveStocks")}</p>
        </div>
      ) : filtered.length === 0 ? (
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
