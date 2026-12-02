export type Locale = "ar" | "en";
export type ThemeMode = "light" | "dark";
export type StockFilter = "all" | "gainers" | "losers" | "notes";
export type StockSort = "default" | "price_desc" | "gainers" | "losers";
export type StockSector =
  | "technology"
  | "finance"
  | "healthcare"
  | "energy"
  | "consumer"
  | "industrial"
  | "automotive"
  | "other";

export interface PlatformSettings {
  id?: number;
  platform_name: string;
  usd_to_lyd: number;
  news_enabled: boolean;
}

/** Exact `stocks` table shape */
export interface StockRow {
  id: string | number;
  symbol: string;
  name: string | null;
  sector: string | null;
  is_active: boolean;
  sort_order: number | null;
  created_at?: string | null;
}

/** Exact `stock_notes` table shape */
export interface StockNote {
  id: string | number;
  symbol: string;
  title: string | null;
  content: string | null;
  sentiment: string | null;
  target_price: number | null;
  created_at: string | null;
}

/** Exact `news_items_state` table shape */
export interface NewsItemState {
  news_id: string | number;
  headline: string | null;
  is_hidden: boolean;
}

export interface StockQuote {
  current: number;
  change: number;
  percentChange: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
}

export interface StockProfile {
  name: string;
  ticker: string;
  logo?: string;
  exchange?: string;
  industry?: string;
  weburl?: string;
}

export interface StockNotePreview {
  id: string;
  title: string | null;
  snippet: string;
  sentiment: string | null;
  target_price: number | null;
}

export interface StockData {
  symbol: string;
  name: string;
  nameAr?: string;
  sector: StockSector;
  sortOrder: number;
  quote: StockQuote | null;
  profile: StockProfile | null;
  notesCount: number;
  notePreviews: StockNotePreview[];
}

export interface MarketNewsItem {
  id: string;
  headline: string;
  summary: string;
  category: string;
  source: string;
  url: string;
  image: string;
  datetime: number;
}
