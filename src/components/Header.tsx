"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppProviders";
import { formatExchangeRate } from "@/lib/format";
import { cn } from "@/lib/utils";

const iconProps = { strokeWidth: 1.75, absoluteStrokeWidth: true as const };

export function Header() {
  const { settings, locale, theme, toggleLocale, toggleTheme, tr } = useApp();
  const pathname = usePathname();

  const links = [
    { href: "/", label: tr("navHome") },
    { href: "/stocks", label: tr("navStocks") },
    ...(settings.news_enabled ? [{ href: "/news", label: tr("navNews") }] : []),
  ];

  return (
    <header className="site-header sticky top-0 z-50 border-b border-[var(--border)] bg-white dark:bg-[#0B1117]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="group flex min-w-0 max-w-[55%] items-center gap-2.5 sm:max-w-none">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-sm font-bold text-white">
            ب
          </span>
          <span className="min-w-0 truncate text-sm font-bold tracking-tight text-[#0F172A] transition group-hover:text-[var(--primary)] dark:text-[#F1F5F9] sm:text-base">
            {settings.platform_name}
          </span>
        </Link>

        <nav className="hidden min-w-0 items-center gap-0.5 md:flex">
          {links.map((link) => {
            const active =
              pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition",
                  active
                    ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                    : "text-[#475569] hover:bg-[var(--surface-muted)] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden min-w-0 items-center gap-1.5 rounded-lg border border-[color-mix(in_srgb,var(--secondary)_24%,var(--border))] bg-[var(--secondary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--secondary)] sm:flex">
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" {...iconProps} />
            <span className="shrink-0">{tr("exchangeLabel")}</span>
            <span className="font-mono-nums shrink-0 tabular-nums">
              {formatExchangeRate(settings.usd_to_lyd, locale)}
            </span>
            <span className="shrink-0">{tr("exchangeSuffix")}</span>
          </div>

          <Button type="button" variant="outline" size="sm" onClick={toggleLocale}>
            {locale === "ar" ? tr("langEn") : tr("langAr")}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === "dark" ? tr("themeLight") : tr("themeDark")}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" {...iconProps} />
            ) : (
              <Moon className="h-4 w-4" {...iconProps} />
            )}
          </Button>
        </div>
      </div>

      <nav className="relative z-10 flex gap-1 border-t border-[var(--border)] bg-white px-2 py-1.5 dark:bg-[#0B1117] md:hidden">
        {links.map((link) => {
          const active =
            pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "min-w-0 flex-1 rounded-lg px-2 py-2 text-center text-xs font-semibold",
                active
                  ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                  : "text-[#475569] dark:text-[#94A3B8]",
              )}
            >
              <span className="block truncate">{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
