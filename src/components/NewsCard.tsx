"use client";

import { ArrowUpRight, Newspaper } from "lucide-react";
import { useApp } from "@/context/AppProviders";
import { formatDateTime } from "@/lib/format";
import type { MarketNewsItem } from "@/lib/types";

const iconProps = { strokeWidth: 1.75, absoluteStrokeWidth: true as const };

export function NewsCard({ item }: { item: MarketNewsItem }) {
  const { locale, tr } = useApp();

  return (
    <article className="surface-card min-w-0 overflow-hidden rounded-2xl transition hover:border-[color-mix(in_srgb,var(--primary)_40%,var(--border))]">
      <div className="aspect-[16/9] overflow-hidden bg-[var(--surface-muted)]">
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
          <div className="flex h-full items-center justify-center gap-2 text-sm font-medium text-muted-ink">
            <Newspaper className="h-5 w-5 text-[var(--primary)]" {...iconProps} />
            {tr("newsTitle")}
          </div>
        )}
      </div>
      <div className="min-w-0 space-y-3 p-5">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-muted-ink">
          <span className="max-w-full truncate rounded-md bg-[var(--surface-muted)] px-2 py-0.5 font-semibold text-ink">
            {item.source || "—"}
          </span>
          {item.category ? (
            <span className="max-w-full truncate rounded-md bg-[var(--primary-soft)] px-2 py-0.5 font-semibold text-[var(--primary)]">
              {item.category}
            </span>
          ) : null}
          <span dir="ltr" className="font-mono-nums shrink-0">
            {formatDateTime(item.datetime, locale)}
          </span>
        </div>
        <h3 className="break-words text-base font-bold leading-snug text-ink">{item.headline}</h3>
        {item.summary && (
          <p className="line-clamp-3 break-words text-sm leading-relaxed text-muted-ink">
            {item.summary}
          </p>
        )}
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--secondary)] transition hover:opacity-80"
        >
          {tr("readMore")}
          <ArrowUpRight className="h-3.5 w-3.5" {...iconProps} />
        </a>
      </div>
    </article>
  );
}
