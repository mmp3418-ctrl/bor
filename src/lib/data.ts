import {
  DEFAULT_NEWS_ENABLED,
  DEFAULT_PLATFORM_NAME,
  DEFAULT_USD_TO_LYD,
} from "./constants";
import {
  fetchMarketNews,
  fetchProfile,
  fetchProfilesBatch,
  fetchQuote,
  fetchQuotesBatch,
} from "./market";
import { toNotePreview } from "./notes";
import { getCuratedMeta, resolveSector } from "./sectors";
import { parsePlatformSettings, SETTINGS_FALLBACK } from "./settings";
import { supabase } from "./supabase";
import type {
  MarketNewsItem,
  NewsItemState,
  PlatformSettings,
  StockData,
  StockNote,
  StockNotePreview,
  StockRow,
  StockSector,
} from "./types";

/** Exact schema: only `is_active === true`. */
export function isStockActive(row: StockRow): boolean {
  return row.is_active === true;
}

function resolveStockName(row: StockRow | undefined, symbol: string, profileName?: string): string {
  if (profileName) return profileName;
  if (row?.name) return row.name;
  const curated = getCuratedMeta(symbol);
  if (curated) return curated.name;
  return symbol;
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  try {
    const { data, error } = await supabase
      .from("platform_settings")
      .select("id, platform_name, usd_to_lyd, news_enabled")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return { ...SETTINGS_FALLBACK };
    return parsePlatformSettings(data as Record<string, unknown>);
  } catch {
    return {
      id: 1,
      platform_name: DEFAULT_PLATFORM_NAME,
      usd_to_lyd: DEFAULT_USD_TO_LYD,
      news_enabled: DEFAULT_NEWS_ENABLED,
    };
  }
}

/** Only active admin stocks, ordered by `sort_order` asc. No hardcoded fallbacks. */
export async function getActiveStocks(): Promise<StockRow[]> {
  try {
    const { data, error } = await supabase
      .from("stocks")
      .select("id, symbol, name, sector, is_active, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) return [];

    return (data as StockRow[])
      .filter((row) => row.is_active === true && !!row.symbol)
      .map((row) => ({
        ...row,
        symbol: String(row.symbol).toUpperCase().trim(),
        sort_order: typeof row.sort_order === "number" ? row.sort_order : 0,
      }))
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  } catch {
    return [];
  }
}

export async function getStockNotes(symbol?: string): Promise<StockNote[]> {
  try {
    const { data, error } = await supabase
      .from("stock_notes")
      .select("id, symbol, title, content, sentiment, target_price, created_at")
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    const notes = data as StockNote[];
    if (!symbol) return notes;
    const upper = symbol.toUpperCase();
    return notes.filter((note) => String(note.symbol || "").toUpperCase() === upper);
  } catch {
    return [];
  }
}

export async function getNotesBySymbolMap(
  symbols: string[],
): Promise<Record<string, StockNote[]>> {
  const map: Record<string, StockNote[]> = {};
  symbols.forEach((s) => {
    map[s.toUpperCase()] = [];
  });
  try {
    const { data, error } = await supabase
      .from("stock_notes")
      .select("id, symbol, title, content, sentiment, target_price, created_at")
      .order("created_at", { ascending: false });
    if (error || !data) return map;
    for (const note of data as StockNote[]) {
      const key = String(note.symbol || "")
        .toUpperCase()
        .trim();
      if (!key || !(key in map)) continue;
      map[key].push(note);
    }
    return map;
  } catch {
    return map;
  }
}

export async function getHiddenNewsIds(): Promise<Set<string>> {
  const hidden = new Set<string>();
  try {
    const { data, error } = await supabase
      .from("news_items_state")
      .select("news_id, headline, is_hidden")
      .eq("is_hidden", true);
    if (error || !data) return hidden;
    for (const raw of data as NewsItemState[]) {
      if (raw.is_hidden !== true) continue;
      if (raw.news_id != null) hidden.add(String(raw.news_id));
      if (raw.headline) hidden.add(raw.headline.trim().toLowerCase());
    }
    return hidden;
  } catch {
    return hidden;
  }
}

function toStockData(
  symbol: string,
  row: StockRow | undefined,
  quote: StockData["quote"],
  profile: StockData["profile"],
  notes: StockNote[],
): StockData {
  const curated = getCuratedMeta(symbol);
  const sector: StockSector = resolveSector(symbol, row?.sector, profile?.industry);
  const notePreviews: StockNotePreview[] = notes.slice(0, 2).map(toNotePreview);
  return {
    symbol,
    name: resolveStockName(row, symbol, profile?.name),
    nameAr: curated?.nameAr,
    sector,
    sortOrder: row?.sort_order ?? 0,
    quote,
    profile,
    notesCount: notes.length,
    notePreviews,
  };
}

export async function getEnrichedStocks(): Promise<StockData[]> {
  const rows = await getActiveStocks();
  if (rows.length === 0) return [];

  const symbols = rows.map((r) => r.symbol.toUpperCase());
  const [quotes, profiles, notesMap] = await Promise.all([
    fetchQuotesBatch(symbols),
    fetchProfilesBatch(symbols),
    getNotesBySymbolMap(symbols),
  ]);

  return rows.map((row) => {
    const symbol = row.symbol.toUpperCase();
    return toStockData(
      symbol,
      row,
      quotes[symbol] || null,
      profiles[symbol] || null,
      notesMap[symbol] || [],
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

  if (!row) {
    return { stock: null, notes: [] };
  }

  const [quote, profile, notes] = await Promise.all([
    fetchQuote(upper),
    fetchProfile(upper),
    getStockNotes(upper),
  ]);

  return {
    stock: toStockData(upper, row, quote, profile, notes),
    notes,
  };
}

export async function getFilteredNews(): Promise<MarketNewsItem[]> {
  const settings = await getPlatformSettings();
  if (!settings.news_enabled) return [];

  const [news, hidden] = await Promise.all([fetchMarketNews(), getHiddenNewsIds()]);
  if (hidden.size === 0) return news;

  return news.filter((item) => {
    if (hidden.has(String(item.id))) return false;
    if (hidden.has(item.headline.trim().toLowerCase())) return false;
    return true;
  });
}
