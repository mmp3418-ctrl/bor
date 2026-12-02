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
import { parsePlatformSettings } from "./settings";
import { safeMaybeRow, safeRows } from "./safe-query";
import { normalizeSymbol } from "./symbol";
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

function createdAtMs(value: string | null | undefined): number {
  if (!value) return 0;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : 0;
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  const data = await safeMaybeRow(
    supabase
      .from("platform_settings")
      .select("id, platform_name, usd_to_lyd, news_enabled")
      .eq("id", 1)
      .maybeSingle(),
  );

  if (!data) {
    return {
      id: 1,
      platform_name: DEFAULT_PLATFORM_NAME,
      usd_to_lyd: DEFAULT_USD_TO_LYD,
      news_enabled: DEFAULT_NEWS_ENABLED,
    };
  }

  return parsePlatformSettings(data as Record<string, unknown>);
}

/**
 * Active Admin stocks only.
 * Order: sort_order ASC, then created_at DESC.
 * Empty when zero `is_active === true` rows.
 */
export async function getActiveStocks(): Promise<StockRow[]> {
  const data = await safeRows(
    supabase
      .from("stocks")
      .select("id, symbol, name, sector, is_active, sort_order, created_at")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
  );

  if (data.length === 0) return [];

  return (data as StockRow[])
    .filter((row) => row.is_active === true && !!normalizeSymbol(row.symbol))
    .map((row) => ({
      ...row,
      symbol: normalizeSymbol(row.symbol),
      sort_order: typeof row.sort_order === "number" ? row.sort_order : 0,
      created_at: row.created_at ?? null,
    }))
    .sort((a, b) => {
      const byOrder = (a.sort_order ?? 0) - (b.sort_order ?? 0);
      if (byOrder !== 0) return byOrder;
      return createdAtMs(b.created_at) - createdAtMs(a.created_at);
    });
}

/** Empty `stock_notes` (0 rows) is normal — returns []. */
export async function getStockNotes(symbol?: string): Promise<StockNote[]> {
  let query = supabase
    .from("stock_notes")
    .select("id, symbol, title, content, sentiment, target_price, created_at")
    .order("created_at", { ascending: false });

  if (symbol) {
    query = query.ilike("symbol", normalizeSymbol(symbol));
  }

  const data = await safeRows(query);
  if (!symbol) {
    return (data as StockNote[]).map((note) => ({
      ...note,
      symbol: normalizeSymbol(note.symbol),
    }));
  }

  const upper = normalizeSymbol(symbol);
  return (data as StockNote[])
    .map((note) => ({ ...note, symbol: normalizeSymbol(note.symbol) }))
    .filter((note) => note.symbol === upper);
}

/** Empty notes table → empty maps, never an error state. */
export async function getNotesBySymbolMap(
  symbols: string[],
): Promise<Record<string, StockNote[]>> {
  const map: Record<string, StockNote[]> = {};
  symbols.forEach((s) => {
    map[normalizeSymbol(s)] = [];
  });

  if (symbols.length === 0) return map;

  const data = await safeRows(
    supabase
      .from("stock_notes")
      .select("id, symbol, title, content, sentiment, target_price, created_at")
      .order("created_at", { ascending: false }),
  );

  for (const note of data as StockNote[]) {
    const key = normalizeSymbol(note.symbol);
    if (!key || !(key in map)) continue;
    map[key].push({ ...note, symbol: key });
  }
  return map;
}

/**
 * Empty `news_items_state` means nothing is hidden.
 * 0 rows is success — show all fetched news when news is enabled.
 */
export async function getHiddenNewsIds(): Promise<Set<string>> {
  const hidden = new Set<string>();
  const data = await safeRows(
    supabase.from("news_items_state").select("news_id, headline, is_hidden").eq("is_hidden", true),
  );

  for (const raw of data as NewsItemState[]) {
    if (raw.is_hidden !== true) continue;
    if (raw.news_id != null) hidden.add(String(raw.news_id));
    if (raw.headline) hidden.add(raw.headline.trim().toLowerCase());
  }
  return hidden;
}

function toStockData(
  symbol: string,
  row: StockRow | undefined,
  quote: StockData["quote"],
  profile: StockData["profile"],
  notes: StockNote[],
): StockData {
  const normalized = normalizeSymbol(symbol);
  const curated = getCuratedMeta(normalized);
  const sector: StockSector = resolveSector(normalized, row?.sector, profile?.industry);
  const notePreviews: StockNotePreview[] = notes.slice(0, 2).map(toNotePreview);
  return {
    symbol: normalized,
    name: resolveStockName(row, normalized, profile?.name),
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

  const symbols = rows.map((r) => normalizeSymbol(r.symbol));
  const [quotes, profiles, notesMap] = await Promise.all([
    fetchQuotesBatch(symbols),
    fetchProfilesBatch(symbols),
    getNotesBySymbolMap(symbols),
  ]);

  return rows.map((row) => {
    const symbol = normalizeSymbol(row.symbol);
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
  const upper = normalizeSymbol(symbol);
  const rows = await getActiveStocks();
  const row = rows.find((r) => normalizeSymbol(r.symbol) === upper);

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
