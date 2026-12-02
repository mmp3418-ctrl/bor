"use client";

import { useApp } from "@/context/AppProviders";

export function DataErrorBanner({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry?: () => void;
}) {
  const { tr } = useApp();
  if (!message) return null;

  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-200"
    >
      <p className="font-semibold">{tr("dataErrorTitle")}</p>
      <p className="mt-1 leading-relaxed">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-600"
        >
          {tr("retry")}
        </button>
      ) : null}
    </div>
  );
}
