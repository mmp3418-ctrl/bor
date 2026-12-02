"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";

export function Footer() {
  const { settings, tr } = useApp();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--surface-muted)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-md">
            <p className="text-base font-bold text-ink">{settings.platform_name}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-ink">{tr("footerTagline")}</p>
          </div>
          <div className="flex gap-4 text-sm font-medium text-muted-ink">
            <Link href="/" className="transition hover:text-[var(--primary)]">
              {tr("navHome")}
            </Link>
            <Link href="/stocks" className="transition hover:text-[var(--primary)]">
              {tr("navStocks")}
            </Link>
            {settings.news_enabled ? (
              <Link href="/news" className="transition hover:text-[var(--primary)]">
                {tr("navNews")}
              </Link>
            ) : null}
          </div>
        </div>
        <p className="text-xs text-soft-ink">
          © {year} {settings.platform_name}. {tr("footerRights")}
        </p>
      </div>
    </footer>
  );
}
