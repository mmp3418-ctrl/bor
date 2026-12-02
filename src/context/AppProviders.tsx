"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/lib/supabase";
import {
  DEFAULT_NEWS_ENABLED,
  DEFAULT_PLATFORM_NAME,
  DEFAULT_USD_TO_LYD,
} from "@/lib/constants";
import type { Locale, PlatformSettings, ThemeMode } from "@/lib/types";
import { t, type TranslationKey } from "@/i18n/translations";

interface AppContextValue {
  locale: Locale;
  theme: ThemeMode;
  settings: PlatformSettings;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toggleLocale: () => void;
  tr: (key: TranslationKey) => string;
  dir: "rtl" | "ltr";
}

const AppContext = createContext<AppContextValue | null>(null);

const SETTINGS_FALLBACK: PlatformSettings = {
  platform_name: DEFAULT_PLATFORM_NAME,
  usd_to_lyd: DEFAULT_USD_TO_LYD,
  news_enabled: DEFAULT_NEWS_ENABLED,
};

function parseSettings(row: Record<string, unknown> | null | undefined): PlatformSettings {
  if (!row) return SETTINGS_FALLBACK;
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
}

export function AppProviders({
  children,
  initialSettings,
}: {
  children: ReactNode;
  initialSettings?: PlatformSettings;
}) {
  const [locale, setLocaleState] = useState<Locale>("ar");
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [settings, setSettings] = useState<PlatformSettings>(initialSettings || SETTINGS_FALLBACK);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const savedLocale = window.localStorage.getItem("borsa-locale") as Locale | null;
    const savedTheme = window.localStorage.getItem("borsa-theme") as ThemeMode | null;
    if (savedLocale === "ar" || savedLocale === "en") setLocaleState(savedLocale);
    if (savedTheme === "light" || savedTheme === "dark") setThemeState(savedTheme);
    else if (window.matchMedia("(prefers-color-scheme: dark)").matches) setThemeState("dark");
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === "ar" ? "rtl" : "ltr";
    root.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("borsa-locale", locale);
    window.localStorage.setItem("borsa-theme", theme);
  }, [locale, theme, hydrated]);

  useEffect(() => {
    let mounted = true;

    async function loadSettings() {
      try {
        const { data } = await supabase.from("platform_settings").select("*").limit(1).maybeSingle();
        if (mounted && data) setSettings(parseSettings(data as Record<string, unknown>));
      } catch {
        // keep fallback silently
      }
    }

    loadSettings();

    const channel = supabase
      .channel("platform_settings_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "platform_settings" },
        (payload) => {
          const next = (payload.new || payload.old) as Record<string, unknown> | undefined;
          if (next) setSettings(parseSettings(next));
        },
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);
  const setTheme = useCallback((next: ThemeMode) => setThemeState(next), []);
  const toggleTheme = useCallback(
    () => setThemeState((prev) => (prev === "dark" ? "light" : "dark")),
    [],
  );
  const toggleLocale = useCallback(
    () => setLocaleState((prev) => (prev === "ar" ? "en" : "ar")),
    [],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      theme,
      settings,
      setLocale,
      setTheme,
      toggleTheme,
      toggleLocale,
      tr: (key) => t(locale, key),
      dir: locale === "ar" ? "rtl" : "ltr",
    }),
    [locale, theme, settings, setLocale, setTheme, toggleTheme, toggleLocale],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProviders");
  return ctx;
}
