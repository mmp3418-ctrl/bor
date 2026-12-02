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
  platform_name: string;
  usd_to_lyd: number;
  news_enabled: boolean;
}

export interface StockRow {
  id?: string | number;
  symbol: string;
  name?: string | null;
  company_name?: string | null;
  sector?: string | null;
  category?: string | null;
  enabled?: boolean | null;
  is_active?: boolean | null;
  active?: boolean | null;
}

export interface StockNote {
  id: string | number;
  symbol: string;
  title?: string | null;
  content?: string | null;
  body?: string | null;
  note?: string | null;
  analysis?: string | null;
  prediction?: string | null;
  note_type?: string | null;
  type?: string | null;
  author?: string | null;
  created_at?: string | null;
}

export interface NewsItemState {
  id?: string | number;
  news_id?: string | number | null;
  url?: string | null;
  headline?: string | null;
  visible?: boolean | null;
  is_visible?: boolean | null;
  hidden?: boolean | null;
  enabled?: boolean | null;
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

export interface StockData {
  symbol: string;
  name: string;
  nameAr?: string;
  sector: StockSector;
  quote: StockQuote | null;
  profile: StockProfile | null;
  notesCount: number;
}

export interface MarketNewsItem {
  id: string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  image: string;
  datetime: number;
}
