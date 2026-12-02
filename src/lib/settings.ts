import {
  DEFAULT_NEWS_ENABLED,
  DEFAULT_PLATFORM_NAME,
  DEFAULT_USD_TO_LYD,
} from "./constants";
import type { PlatformSettings } from "./types";

export const SETTINGS_FALLBACK: PlatformSettings = {
  id: 1,
  platform_name: DEFAULT_PLATFORM_NAME,
  usd_to_lyd: DEFAULT_USD_TO_LYD,
  news_enabled: DEFAULT_NEWS_ENABLED,
};

export function parsePlatformSettings(
  row: Record<string, unknown> | null | undefined,
): PlatformSettings {
  if (!row) return { ...SETTINGS_FALLBACK };

  const name =
    typeof row.platform_name === "string" && row.platform_name.trim()
      ? row.platform_name.trim()
      : DEFAULT_PLATFORM_NAME;

  const rateRaw = row.usd_to_lyd;
  const rate = typeof rateRaw === "number" ? rateRaw : Number(rateRaw);

  const newsRaw = row.news_enabled;
  const newsEnabled = newsRaw === true || newsRaw === "true" || newsRaw === 1 || newsRaw === "1";

  return {
    id: typeof row.id === "number" ? row.id : 1,
    platform_name: name,
    usd_to_lyd: Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_USD_TO_LYD,
    // Default off unless explicitly true
    news_enabled: newsEnabled,
  };
}
