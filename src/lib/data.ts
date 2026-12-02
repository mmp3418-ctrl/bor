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
import { queryMaybeRow, queryRows } from "./safe-query";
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

export class DataLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DataLoadError";
  }
}

/** Accept real boolean true and common serialized forms from PostgREST. */
export function isStockActive(row: { is_active?: unknown }): boolean {
  const v = row.is_active;
  return v === true || v === 1 || v === "true" || v === "TRUE" || v === "t" || v === "1";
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

function normalizeStockRows(rows: Record<string, unknown>[]): StockRow[] {
  return rows
    .filter((row) => isStockActive(row) && !!normalizeSymbol(String(row.symbol || "")))
    .map((row) => ({
      id: (row.id as string | number) ?? normalizeSymbol(String(row.symbol || "")),
      symbol: normalizeSymbol(String(row.symbol || "")),
      name: (row.name as string | null) ?? null,
      sector: (row.sector as string | null) ?? null,
      is_active: true,
      sort_order: typeof row.sort_order === "number" ? row.sort_order : Number(row.sort_order) || 0,
      created_at: (row.created_at as string | null) ?? null,
    }))
    .sort((a, b) => {
      const byOrder = (a.sort_order ?? 0) - (b.sort_order ?? 0);
      if (byOrder !== 0) return byOrder;
      return createdAtMs(b.created_at) - createdAtMs(a.created_at);
    });
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  const { data, error } = await queryMaybeRow<Record<string, unknown>>(
    "platform_settings",
    supabase
      .from("platform_settings")
      .select("id, platform_name, usd_to_lyd, news_enabled")
      .eq("id", 1)
      .maybeSingle(),
  );

  // Missing settings row is fine → fallbacks. Real query failure still falls back but is logged.
  if (error || !data) {
    return {
      id: 1,
      platform_name: DEFAULT_PLATFORM_NAME,
      usd_to_lyd: DEFAULT_USD_TO_LYD,
      news_enabled: DEFAULT_NEWS_ENABLED,
    };
  }

  return parsePlatformSettings(data);
}

/**
 * Active Admin stocks only.
 * Order: sort_order ASC, then created_at DESC.
 * Throws DataLoadError on real Supabase failures (empty active list is not an error).
 */
export async function getActiveStocks(): Promise<StockRow[]> {
  // Prefer boolean filter; if it fails (schema/type issues), fall back to full read + client filter.
  const primary = await queryRows<Record<string, unknown>>(
    "stocks.active",
    supabase
      .from("stocks")
      .select("id, symbol, name, sector, is_active, sort_order, created_at")
      .eq("is_active", true),
  );

  if (!primary.error) {
    return normalizeStockRows(primary.data);
  }

  // Retry without created_at (column may be absent in some schemas)
  const withoutCreatedAt = await queryRows<Record<string, unknown>>(
    "stocks.active.no_created_at",
    supabase
      .from("stocks")
      .select("id, symbol, name, sector, is_active, sort_order")
      .eq("is_active", true),
  );

  if (!withoutCreatedAt.error) {
    return normalizeStockRows(withoutCreatedAt.data);
  }

  // Last resort: read all rows and filter client-side for truthy is_active
  const allRows = await queryRows<Record<string, unknown>>(
    "stocks.all",
    supabase.from("stocks").select("id, symbol, name, sector, is_active, sort_order, created_at"),
  );

  if (allRows.error) {
    // Try star select as absolute fallback
    const star = await queryRows<Record<string, unknown>>(
      "stocks.star",
      supabase.from("stocks").select("*"),
    );
    if (star.error) {
      throw new DataLoadError(star.error);
    }
    return normalizeStockRows(star.data);
  }

  return normalizeStockRows(allRows.data);
}

/** Empty `stock_notes` (0 rows) is normal — returns []. Real failures throw. */
export async function getStockNotes(symbol?: string): Promise<StockNote[]> {
  let query = supabase
    .from("stock_notes")
    .select("id, symbol, title, content, sentiment, target_price, created_at")
    .order("created_at", { ascending: false });

  if (symbol) {
    query = query.ilike("symbol", normalizeSymbol(symbol));
  }

  const { data, error } = await queryRows<StockNote>("stock_notes", query);
  if (error) {
    // Notes are secondary: log already happened; return [] so stock page still loads
    return [];
  }

  if (!symbol) {
    return data.map((note) => ({ ...note, symbol: normalizeSymbol(note.symbol) }));
  }

  const upper = normalizeSymbol(symbol);
  return data
    .map((note) => ({ ...note, symbol: normalizeSymbol(note.symbol) }))
    .filter((note) => note.symbol === upper);
}

export async function getNotesBySymbolMap(
  symbols: string[],
): Promise<Record<string, StockNote[]>> {
  const map: Record<string, StockNote[]> = {};
  symbols.forEach((s) => {
    map[normalizeSymbol(s)] = [];
  });

  if (symbols.length === 0) return map;

  const { data, error } = await queryRows<StockNote>(
    "stock_notes.map",
    supabase
      .from("stock_notes")
      .select("id, symbol, title, content, sentiment, target_price, created_at")
      .order("created_at", { ascending: false }),
  );

  if (error) return map;

  for (const note of data) {
    const key = normalizeSymbol(note.symbol);
    if (!key || !(key in map)) continue;
    map[key].push({ ...note, symbol: key });
  }
  return map;
}

export async function getHiddenNewsIds(): Promise<Set<string>> {
  const hidden = new Set<string>();
  const { data, error } = await queryRows<NewsItemState>(
    "news_items_state.hidden",
    supabase.from("news_items_state").select("news_id, headline, is_hidden").eq("is_hidden", true),
  );

  if (error) return hidden;

  for (const raw of data) {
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
