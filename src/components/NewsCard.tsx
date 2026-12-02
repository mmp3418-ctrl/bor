"use client";

import { useApp } from "@/context/AppProviders";
import { formatDateTime } from "@/lib/format";
import type { MarketNewsItem } from "@/lib/types";

export function NewsCard({ item }: { item: MarketNewsItem }) {
  const { locale, tr } = useApp();

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-teal-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-600">
      <div className="aspect-[16/9] overflow-hidden bg-gradient-to-br from-teal-800 to-slate-900">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm font-medium text-teal-100/70">
            {tr("newsTitle")}
          </div>
        )}
      </div>
      <div className="space-y-3 p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {item.source || "—"}
          </span>
          {item.category ? (
            <span className="rounded-md bg-teal-50 px-2 py-0.5 font-semibold text-teal-700 dark:bg-teal-950/40 dark:text-teal-300">
              {item.category}
            </span>
          ) : null}
          <span className="tabular-nums">{formatDateTime(item.datetime, locale)}</span>
        </div>
        <h3 className="text-base font-bold leading-snug text-slate-900 dark:text-white">
          {item.headline}
        </h3>
        {item.summary && (
          <p className="line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {item.summary}
          </p>
        )}
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex text-sm font-semibold text-orange-600 transition hover:text-orange-500 dark:text-orange-400"
        >
          {tr("readMore")} →
        </a>
      </div>
    </article>
  );
}
