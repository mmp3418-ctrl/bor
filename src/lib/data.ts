import {
  DEFAULT_NEWS_ENABLED,
  DEFAULT_PLATFORM_NAME,
  DEFAULT_STOCKS,
  DEFAULT_USD_TO_LYD,
} from "./constants";
import {
  fetchMarketNews,
  fetchProfile,
  fetchProfilesBatch,
  fetchQuote,
  fetchQuotesBatch,
} from "./market";
import { getCuratedMeta, resolveSector } from "./sectors";
import { supabase } from "./supabase";
import type {
  MarketNewsItem,
  NewsItemState,
  PlatformSettings,
  StockData,
  StockNote,
  StockRow,
  StockSector,
} from "./types";

function isStockActive(row: StockRow): boolean {
  if (row.enabled === false || row.is_active === false || row.active === false) return false;
  return true;
}

function resolveStockName(row: StockRow | undefined, symbol: string, profileName?: string): string {
  if (profileName) return profileName;
  if (row?.name) return row.name;
  if (row?.company_name) return row.company_name;
  const curated = getCuratedMeta(symbol);
  if (curated) return curated.name;
  return symbol;
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  try {
    const { data, error } = await supabase.from("platform_settings").select("*").limit(1).maybeSingle();
    if (error || !data) {
      return {
        platform_name: DEFAULT_PLATFORM_NAME,
        usd_to_lyd: DEFAULT_USD_TO_LYD,
        news_enabled: DEFAULT_NEWS_ENABLED,
      };
    }
    const row = data as Record<string, unknown>;
    const name =
      (row.platform_name as string) ||
      (row.title as string) ||
      (row.name as string) ||
      DEFAULT_PLATFORM_NAME;
    const rateRaw = row.usd_to_lyd ?? row.exchange_rate ?? row.usd_lyd;
    const rate = typeof rateRaw === "number" ? rateRaw : Number(rateRaw);
    const newsRaw = row.news_enabled ?? row.newsEnabled ?? row.enable_news;
    return {
      platform_name: name,
      usd_to_lyd: Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_USD_TO_LYD,
      news_enabled: newsRaw === false || newsRaw === "false" ? false : true,
    };
  } catch {
    return {
      platform_name: DEFAULT_PLATFORM_NAME,
      usd_to_lyd: DEFAULT_USD_TO_LYD,
      news_enabled: DEFAULT_NEWS_ENABLED,
    };
  }
}

/** Merge curated market universe with any active Supabase stocks. */
export async function getActiveStocks(): Promise<StockRow[]> {
  const bySymbol = new Map<string, StockRow>();

  for (const stock of DEFAULT_STOCKS) {
    bySymbol.set(stock.symbol.toUpperCase(), {
      symbol: stock.symbol.toUpperCase(),
      name: stock.name,
      sector: stock.sector,
      enabled: true,
    });
  }

  try {
    const { data, error } = await supabase.from("stocks").select("*");
    if (!error && data && data.length > 0) {
      for (const raw of data as StockRow[]) {
        if (!raw.symbol || !isStockActive(raw)) continue;
        const symbol = raw.symbol.toUpperCase();
        const existing = bySymbol.get(symbol);
        bySymbol.set(symbol, {
          ...existing,
          ...raw,
          symbol,
          name: raw.name || raw.company_name || existing?.name || symbol,
          sector: raw.sector || raw.category || existing?.sector || null,
          enabled: true,
        });
      }
    }
  } catch {
    // keep curated list silently
  }

  return Array.from(bySymbol.values()).sort((a, b) => a.symbol.localeCompare(b.symbol));
}

export async function getStockNotes(symbol?: string): Promise<StockNote[]> {
  try {
    let query = supabase.from("stock_notes").select("*").order("created_at", { ascending: false });
    if (symbol) {
      query = query.ilike("symbol", symbol);
    }
    const { data, error } = await query;
    if (error || !data) return [];
    return data as StockNote[];
  } catch {
    return [];
  }
}

export async function getNotesCountBySymbol(symbols: string[]): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  symbols.forEach((s) => {
    counts[s.toUpperCase()] = 0;
  });
  try {
    const { data, error } = await supabase.from("stock_notes").select("symbol");
    if (error || !data) return counts;
    for (const row of data as { symbol?: string }[]) {
      const key = (row.symbol || "").toUpperCase();
      if (!key) continue;
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  } catch {
    return counts;
  }
}

function isNewsVisible(state: NewsItemState): boolean {
  if (state.hidden === true) return false;
  if (state.visible === false || state.is_visible === false || state.enabled === false) return false;
  return true;
}

export async function getNewsVisibilityMap(): Promise<{
  hasRules: boolean;
  visibleIds: Set<string>;
  hiddenIds: Set<string>;
  visibleUrls: Set<string>;
  hiddenUrls: Set<string>;
}> {
  const visibleIds = new Set<string>();
  const hiddenIds = new Set<string>();
  const visibleUrls = new Set<string>();
  const hiddenUrls = new Set<string>();
  try {
    const { data, error } = await supabase.from("news_items_state").select("*");
    if (error || !data || data.length === 0) {
      return { hasRules: false, visibleIds, hiddenIds, visibleUrls, hiddenUrls };
    }
    for (const raw of data as NewsItemState[]) {
      const id = raw.news_id != null ? String(raw.news_id) : raw.id != null ? String(raw.id) : "";
      const url = (raw.url || "").trim();
      const visible = isNewsVisible(raw);
      if (id) {
        if (visible) visibleIds.add(id);
        else hiddenIds.add(id);
      }
      if (url) {
        if (visible) visibleUrls.add(url);
        else hiddenUrls.add(url);
      }
    }
    return { hasRules: true, visibleIds, hiddenIds, visibleUrls, hiddenUrls };
  } catch {
    return { hasRules: false, visibleIds, hiddenIds, visibleUrls, hiddenUrls };
  }
}

function toStockData(
  symbol: string,
  row: StockRow | undefined,
  quote: StockData["quote"],
  profile: StockData["profile"],
  notesCount: number,
): StockData {
  const curated = getCuratedMeta(symbol);
  const sector: StockSector = resolveSector(
    symbol,
    row?.sector || row?.category,
    profile?.industry,
  );
  return {
    symbol,
    name: resolveStockName(row, symbol, profile?.name),
    nameAr: curated?.nameAr,
    sector,
    quote,
    profile,
    notesCount,
  };
}

export async function getEnrichedStocks(): Promise<StockData[]> {
  const rows = await getActiveStocks();
  const symbols = rows.map((r) => r.symbol.toUpperCase());
  const [quotes, profiles, noteCounts] = await Promise.all([
    fetchQuotesBatch(symbols),
    fetchProfilesBatch(symbols),
    getNotesCountBySymbol(symbols),
  ]);

  return rows.map((row) => {
    const symbol = row.symbol.toUpperCase();
    return toStockData(
      symbol,
      row,
      quotes[symbol] || null,
      profiles[symbol] || null,
      noteCounts[symbol] || 0,
    );
  });
}

export async function getEnrichedStock(symbol: string): Promise<{
  stock: StockData | null;
  notes: StockNote[];
}> {
  const upper = symbol.toUpperCase();
  const rows = await getActiveStocks();
  const row = rows.find((r) => r.symbol.toUpperCase() === upper);
  const curated = getCuratedMeta(upper);
  const [quote, profile, notes] = await Promise.all([
    fetchQuote(upper),
    fetchProfile(upper),
    getStockNotes(upper),
  ]);

  if (!row && !curated && !quote && !profile) {
    return { stock: null, notes: [] };
  }

  return {
    stock: toStockData(upper, row, quote, profile, notes.length),
    notes,
  };
}

export async function getFilteredNews(): Promise<MarketNewsItem[]> {
  const settings = await getPlatformSettings();
  if (!settings.news_enabled) return [];

  const [news, visibility] = await Promise.all([fetchMarketNews(), getNewsVisibilityMap()]);

  if (!visibility.hasRules) return news;

  return news.filter((item) => {
    const id = String(item.id);
    if (visibility.hiddenIds.has(id) || visibility.hiddenUrls.has(item.url)) return false;
    if (visibility.visibleIds.size > 0 || visibility.visibleUrls.size > 0) {
      return visibility.visibleIds.has(id) || visibility.visibleUrls.has(item.url);
    }
    return true;
  });
}
