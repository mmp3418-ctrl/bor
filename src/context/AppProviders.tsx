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
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { SETTINGS_FALLBACK, parsePlatformSettings } from "@/lib/settings";
import { supabase } from "@/lib/supabase";
import type { Locale, PlatformSettings, ThemeMode } from "@/lib/types";
import { AppToaster } from "@/components/ui/toaster";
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

  const refreshSettings = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("platform_settings")
        .select("id, platform_name, usd_to_lyd, news_enabled")
        .eq("id", 1)
        .maybeSingle();
      // Missing/empty settings row → keep current/fallback silently (not a connection error)
      if (error || !data) return;
      setSettings(parsePlatformSettings(data as Record<string, unknown>));
    } catch {
      // keep current settings silently
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  useRealtimeRefresh({
    channelName: "platform_settings_realtime",
    tables: ["platform_settings", "stocks", "stock_notes", "news_items_state"],
    onRefresh: refreshSettings,
    intervalMs: 20000,
    refreshOnFocus: true,
  });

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

  return (
    <AppContext.Provider value={value}>
      {children}
      <AppToaster />
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProviders");
  return ctx;
}
