"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RotateCcw, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MotionListItem, MotionSection } from "@/components/ui/motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApp } from "@/context/AppProviders";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { SECTOR_KEYS } from "@/lib/constants";
import { sectorLabel } from "@/lib/sectors";
import {
  stocksFilterDefaults,
  stocksFilterSchema,
  type StocksFilterValues,
} from "@/lib/stocks-filter-schema";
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

  const form = useForm<StocksFilterValues>({
    resolver: zodResolver(stocksFilterSchema),
    defaultValues: stocksFilterDefaults,
    mode: "onChange",
  });

  const values = useWatch({ control: form.control }) as StocksFilterValues;
  const query = values?.query ?? "";
  const filter = (values?.filter ?? "all") as StockFilter;
  const sector = (values?.sector ?? "all") as StockSector | "all";
  const sort = (values?.sort ?? "default") as StockSort;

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
        toast.error(tr("dataErrorTitle"));
        return;
      }
      setLoadError(null);
    } catch (err) {
      console.error("[stocks refresh]", err);
      setLoadError(tr("dataErrorGeneric"));
      toast.error(tr("dataErrorTitle"));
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
    form.reset(stocksFilterDefaults);
  }

  return (
    <div className="mx-auto max-w-7xl overflow-x-clip px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <MotionSection className="min-w-0 max-w-2xl">
        <h1 className="text-3xl font-extrabold text-[#0F172A] dark:text-[#F1F5F9]">
          {tr("stocksTitle")}
        </h1>
        <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8]">{tr("stocksSubtitle")}</p>
      </MotionSection>

      <div className="mt-6">
        <DataErrorBanner message={loadError} onRetry={() => void refresh()} />
      </div>

      <Card variant="panel" padding="md" className="mt-8 space-y-6">
        <div className="relative min-w-0">
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B] dark:text-[#7C8EA3]"
            {...iconProps}
          />
          <input
            {...form.register("query")}
            placeholder={tr("searchPlaceholder")}
            className="w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] py-3 pe-10 ps-11 text-sm text-[#0F172A] outline-none transition placeholder:text-[#64748B] focus:border-[var(--primary)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_22%,transparent)] dark:bg-[#0F1720] dark:text-[#F1F5F9] dark:placeholder:text-[#7C8EA3]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => form.setValue("query", "", { shouldValidate: true })}
              aria-label={tr("clearSearch")}
              className="absolute end-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#475569] transition hover:bg-white hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#111923] dark:hover:text-[#F1F5F9]"
            >
              <X className="h-3.5 w-3.5" {...iconProps} />
            </button>
          ) : null}
        </div>

        <Tabs
          value={filter}
          onValueChange={(value) =>
            form.setValue("filter", value as StockFilter, { shouldValidate: true })
          }
        >
          <TabsList>
            {filters.map((item) => (
              <TabsTrigger key={item.key} value={item.key}>
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="min-w-0 space-y-1.5">
            <p className="truncate text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
              {tr("sector")}
            </p>
            <Select
              value={sector}
              onValueChange={(value) =>
                form.setValue("sector", value as StocksFilterValues["sector"], {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger aria-label={tr("sector")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SECTOR_KEYS.map((key) => (
                  <SelectItem key={key} value={key}>
                    {sectorLabel(key, locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-0 space-y-1.5">
            <p className="truncate text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
              {tr("sortLabel")}
            </p>
            <Select
              value={sort}
              onValueChange={(value) =>
                form.setValue("sort", value as StocksFilterValues["sort"], {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger aria-label={tr("sortLabel")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">{tr("sortDefault")}</SelectItem>
                <SelectItem value="price_desc">{tr("sortPriceDesc")}</SelectItem>
                <SelectItem value="gainers">{tr("sortGainers")}</SelectItem>
                <SelectItem value="losers">{tr("sortLosers")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filtersActive ? (
          <div className="flex justify-end border-t border-[var(--border)] pt-3">
            <Button type="button" variant="secondary" size="sm" onClick={resetFilters}>
              <RotateCcw className="h-3.5 w-3.5" {...iconProps} />
              {tr("resetFilters")}
            </Button>
          </div>
        ) : null}
      </Card>

      <div className="my-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5">
        <p className="min-w-0 text-sm font-mono-nums tabular-nums text-[#475569] dark:text-[#94A3B8]">
          {tr("resultsShowing")}{" "}
          <span className="font-bold text-[var(--primary)]">{filtered.length}</span>{" "}
          {tr("resultsOf")}{" "}
          <span className="font-bold text-[#0F172A] dark:text-[#F1F5F9]">{stocks.length}</span>{" "}
          {tr("resultsStocks")}
        </p>
      </div>

      {loadError && stocks.length === 0 ? null : refreshing && stocks.length === 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="min-w-0">
              <StockCardSkeleton />
            </div>
          ))}
        </div>
      ) : stocks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] px-6 py-12 text-center">
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{tr("emptyActiveStocks")}</p>
        </div>
      ) : filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#475569] dark:text-[#94A3B8]">{tr("noStocks")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((stock) => (
            <MotionListItem key={stock.symbol}>
              <StockCard stock={stock} />
            </MotionListItem>
          ))}
        </div>
      )}
    </div>
  );
}
