"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";

export function Footer() {
  const { settings, tr } = useApp();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-md">
            <p className="text-base font-bold text-slate-900 dark:text-white">{settings.platform_name}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {tr("footerTagline")}
            </p>
          </div>
          <div className="flex gap-4 text-sm font-medium text-slate-600 dark:text-slate-300">
            <Link href="/" className="hover:text-teal-700 dark:hover:text-teal-300">
              {tr("navHome")}
            </Link>
            <Link href="/stocks" className="hover:text-teal-700 dark:hover:text-teal-300">
              {tr("navStocks")}
            </Link>
            {settings.news_enabled ? (
              <Link href="/news" className="hover:text-teal-700 dark:hover:text-teal-300">
                {tr("navNews")}
              </Link>
            ) : null}
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-500">
          © {year} {settings.platform_name}. {tr("footerRights")}
        </p>
      </div>
    </footer>
  );
}
