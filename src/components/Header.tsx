"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppProviders";
import { formatExchangeRate } from "@/lib/format";

export function Header() {
  const { settings, locale, theme, toggleLocale, toggleTheme, tr } = useApp();
  const pathname = usePathname();

  const links = [
    { href: "/", label: tr("navHome") },
    { href: "/stocks", label: tr("navStocks") },
    ...(settings.news_enabled ? [{ href: "/news", label: tr("navNews") }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-teal-900/10 bg-white/85 backdrop-blur-md dark:border-teal-100/10 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-teal-400 text-sm font-bold text-white shadow-sm shadow-teal-600/30">
            ب
          </span>
          <span className="truncate text-sm font-bold tracking-tight text-slate-900 transition group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300 sm:text-base">
            {settings.platform_name}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active =
              pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 tabular-nums dark:border-orange-500/30 dark:bg-orange-950/40 dark:text-orange-300 sm:flex">
            <span>{tr("exchangeLabel")}</span>
            <span>{formatExchangeRate(settings.usd_to_lyd, locale)}</span>
            <span>{tr("exchangeSuffix")}</span>
          </div>

          <button
            type="button"
            onClick={toggleLocale}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-teal-300 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-500"
            aria-label="Toggle language"
          >
            {locale === "ar" ? tr("langEn") : tr("langAr")}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-teal-300 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-500"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? tr("themeLight") : tr("themeDark")}
          </button>
        </div>
      </div>

      <nav className="flex border-t border-slate-100 px-2 py-1 md:hidden dark:border-slate-800">
        {links.map((link) => {
          const active =
            pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex-1 rounded-lg px-2 py-2 text-center text-xs font-semibold ${
                active
                  ? "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
