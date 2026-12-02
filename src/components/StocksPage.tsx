"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RotateCcw, Search, X } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { SECTOR_KEYS } from "@/lib/constants";
import { sectorLabel } from "@/lib/sectors";
import type { StockData, StockFilter, StockSector, StockSort } from "@/lib/types";
import { DataErrorBanner } from "./DataErrorBanner";
import { StockCard } from "./StockCard";
import { StockCardSkeleton } from "./ui/Skeleton";

const iconProps = { strokeWidth: 1.75, absoluteStrokeWidth: true as const };

function stocksSignature(stocks: StockData[]): string {
  return stocks
    .map(
      (s) =>
        `${s.symbol}:${s.sortOrder}:${s.quote?.current ?? ""}:${s.quote?.percentChange ?? ""}:${s.notesCount}`,
    )
    .join("|");
}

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
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StockFilter>("all");
  const [sector, setSector] = useState<StockSector | "all">("all");
  const [sort, setSort] = useState<StockSort>("default");

  useEffect(() => {
    setStocks(initialStocks);
    setLoadError(initialError ? tr("dataErrorGeneric") : null);
  }, [initialStocks, initialError, tr]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/stocks", { cache: "no-store" });
      const data = (await res.json()) as { stocks?: StockData[]; error?: string | null };
      if (Array.isArray(data.stocks)) {
        setStocks((prev) =>
          stocksSignature(prev) === stocksSignature(data.stocks!) ? prev : data.stocks!,
        );
      }
      if (!res.ok || data.error) {
        setLoadError(tr("dataErrorGeneric"));
        if (data.error) console.error("[stocks refresh]", data.error);
        return;
      }
      setLoadError(null);
    } catch (err) {
      console.error("[stocks refresh]", err);
      setLoadError(tr("dataErrorGeneric"));
    } finally {
      setRefreshing(false);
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
        <h1 className="text-3xl font-extrabold text-ink">{tr("stocksTitle")}</h1>
        <p className="mt-2 text-sm text-muted-ink">{tr("stocksSubtitle")}</p>
      </div>

      <div className="mt-6">
        <DataErrorBanner message={loadError} onRetry={() => void refresh()} />
      </div>

      <div className="glass-panel sticky top-[4.25rem] z-30 mt-8 space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-ink"
            {...iconProps}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr("searchPlaceholder")}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3 pe-10 ps-10 text-sm text-ink outline-none transition focus:border-[var(--primary)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_25%,transparent)]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={tr("clearSearch")}
              className="absolute end-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-ink transition hover:bg-[var(--surface-muted)] hover:text-ink"
            >
              <X className="h-3.5 w-3.5" {...iconProps} />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                filter === item.key
                  ? "bg-[var(--primary)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-muted-ink hover:border-[var(--primary)] hover:text-[var(--primary)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-muted-ink">
            {tr("sector")}
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value as StockSector | "all")}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium text-ink outline-none focus:border-[var(--primary)]"
            >
              {SECTOR_KEYS.map((key) => (
                <option key={key} value={key}>
                  {sectorLabel(key, locale)}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-semibold text-muted-ink">
            {tr("sortLabel")}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as StockSort)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium text-ink outline-none focus:border-[var(--primary)]"
            >
              <option value="default">{tr("sortDefault")}</option>
              <option value="price_desc">{tr("sortPriceDesc")}</option>
              <option value="gainers">{tr("sortGainers")}</option>
              <option value="losers">{tr("sortLosers")}</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-mono-nums text-muted-ink">
            {tr("resultsShowing")}{" "}
            <span className="font-bold text-[var(--primary)]">{filtered.length}</span>{" "}
            {tr("resultsOf")} <span className="font-bold text-ink">{stocks.length}</span>{" "}
            {tr("resultsStocks")}
          </p>
          {filtersActive ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[color-mix(in_srgb,var(--secondary)_30%,var(--border))] bg-[var(--secondary-soft)] px-3 py-1.5 text-xs font-bold text-[var(--secondary)] transition hover:opacity-90"
            >
              <RotateCcw className="h-3.5 w-3.5" {...iconProps} />
              {tr("resetFilters")}
            </button>
          ) : null}
        </div>
      </div>

      {loadError && stocks.length === 0 ? null : refreshing && stocks.length === 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <StockCardSkeleton key={i} />
          ))}
        </div>
      ) : stocks.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] px-6 py-12 text-center">
          <p className="text-sm text-muted-ink">{tr("emptyActiveStocks")}</p>
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-12 text-center text-sm text-muted-ink">{tr("noStocks")}</p>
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
