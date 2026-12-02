"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { useApp } from "@/context/AppProviders";

const iconProps = { strokeWidth: 1.75, absoluteStrokeWidth: true as const };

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
      className="rounded-2xl border border-[color-mix(in_srgb,var(--danger)_35%,var(--border))] bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" {...iconProps} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{tr("dataErrorTitle")}</p>
          <p className="mt-1 leading-relaxed opacity-90">{message}</p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--danger)] px-3 py-1.5 text-xs font-bold text-white transition hover:opacity-90"
            >
              <RefreshCw className="h-3.5 w-3.5" {...iconProps} />
              {tr("retry")}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
