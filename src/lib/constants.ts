export const ENV = {
  FINNHUB_API_KEY:
    process.env.NEXT_PUBLIC_FINNHUB_API_KEY ||
    "dc841cpr01qmf0if70rgdc841cpr01qmf0if70s0",
  SUPABASE_URL:
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    "https://bkchxepmfwyemgfobpjp.supabase.co",
  SUPABASE_ANON_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "sb_publishable_d3JWjc-jHy3cyC-6kJySWA_igcAIqtU",
} as const;

export const DEFAULT_PLATFORM_NAME = "منصة البورصة والتحليل المالي";
export const DEFAULT_USD_TO_LYD = 7.5;
export const DEFAULT_NEWS_ENABLED = true;

export const DEFAULT_STOCKS = [
  { symbol: "AAPL", name: "Apple Inc." },
  { symbol: "MSFT", name: "Microsoft Corporation" },
  { symbol: "NVDA", name: "NVIDIA Corporation" },
  { symbol: "TSLA", name: "Tesla, Inc." },
  { symbol: "AMZN", name: "Amazon.com, Inc." },
  { symbol: "GOOGL", name: "Alphabet Inc." },
  { symbol: "META", name: "Meta Platforms, Inc." },
] as const;

export const MARKET_API_BASE = "https://finnhub.io/api/v1";
