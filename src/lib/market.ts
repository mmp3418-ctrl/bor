import { ENV, MARKET_API_BASE, MARKET_BATCH_SIZE } from "./constants";
import { cachedFetch } from "./market-cache";
import { normalizeSymbol } from "./symbol";
import type { MarketNewsItem, StockProfile, StockQuote } from "./types";

type RawQuote = {
  c?: number;
  d?: number;
  dp?: number;
  h?: number;
  l?: number;
  o?: number;
  pc?: number;
};

type RawProfile = {
  name?: string;
  ticker?: string;
  logo?: string;
  exchange?: string;
  finnhubIndustry?: string;
  weburl?: string;
};

type RawNews = {
  id?: number | string;
  headline?: string;
  summary?: string;
  category?: string;
  source?: string;
  url?: string;
  image?: string;
  datetime?: number;
};

const QUOTE_TTL = 45_000;
const PROFILE_TTL = 10 * 60_000;
const NEWS_TTL = 90_000;

async function marketFetch<T>(path: string, fallback: T): Promise<T> {
  try {
    const separator = path.includes("?") ? "&" : "?";
    const url = `${MARKET_API_BASE}${path}${separator}token=${ENV.FINNHUB_API_KEY}`;
    const res = await fetch(url, {
      next: { revalidate: 60 },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as T;
    return data ?? fallback;
  } catch {
    return fallback;
  }
}

async function mapInBatches<T, R>(
  items: T[],
  batchSize: number,
  mapper: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const chunk = items.slice(i, i + batchSize);
    const chunkResults = await Promise.all(chunk.map(mapper));
    results.push(...chunkResults);
  }
  return results;
}

export async function fetchQuote(symbol: string): Promise<StockQuote | null> {
  const ticker = normalizeSymbol(symbol);
  return cachedFetch(`quote:${ticker}`, QUOTE_TTL, async () => {
    const data = await marketFetch<RawQuote>(`/quote?symbol=${encodeURIComponent(ticker)}`, {});
    if (typeof data.c !== "number" || Number.isNaN(data.c)) return null;
    return {
      current: data.c ?? 0,
      change: data.d ?? 0,
      percentChange: data.dp ?? 0,
      high: data.h ?? 0,
      low: data.l ?? 0,
      open: data.o ?? 0,
      previousClose: data.pc ?? 0,
    };
  });
}

export async function fetchProfile(symbol: string): Promise<StockProfile | null> {
  const ticker = normalizeSymbol(symbol);
  return cachedFetch(`profile:${ticker}`, PROFILE_TTL, async () => {
    const data = await marketFetch<RawProfile>(
      `/stock/profile2?symbol=${encodeURIComponent(ticker)}`,
      {},
    );
    if (!data.name && !data.ticker) return null;
    return {
      name: data.name || ticker,
      ticker: normalizeSymbol(data.ticker || ticker),
      logo: data.logo,
      exchange: data.exchange,
      industry: data.finnhubIndustry,
      weburl: data.weburl,
    };
  });
}

export async function fetchMarketNews(): Promise<MarketNewsItem[]> {
  return cachedFetch("news:general", NEWS_TTL, async () => {
    const data = await marketFetch<RawNews[]>(`/news?category=general`, []);
    if (!Array.isArray(data)) return [];
    return data
      .filter((item) => item.headline && item.url)
      .slice(0, 50)
      .map((item, index) => ({
        id: String(item.id ?? `${item.url}-${index}`),
        headline: item.headline || "",
        summary: item.summary || "",
        category: item.category || "",
        source: item.source || "",
        url: item.url || "",
        image: item.image || "",
        datetime: item.datetime || 0,
      }));
  });
}

export async function fetchQuotesBatch(
  symbols: string[],
): Promise<Record<string, StockQuote | null>> {
  const unique = Array.from(new Set(symbols.map(normalizeSymbol).filter(Boolean)));
  const entries = await mapInBatches(unique, MARKET_BATCH_SIZE, async (symbol) => {
    const quote = await fetchQuote(symbol);
    return [symbol, quote] as const;
  });
  return Object.fromEntries(entries);
}

export async function fetchProfilesBatch(
  symbols: string[],
): Promise<Record<string, StockProfile | null>> {
  const unique = Array.from(new Set(symbols.map(normalizeSymbol).filter(Boolean)));
  const entries = await mapInBatches(unique, MARKET_BATCH_SIZE, async (symbol) => {
    const profile = await fetchProfile(symbol);
    return [symbol, profile] as const;
  });
  return Object.fromEntries(entries);
}
