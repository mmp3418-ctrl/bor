"use client";

export function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="surface-card min-w-0 overflow-hidden rounded-2xl p-4">
      <p className="truncate text-xs font-medium text-muted-ink">{label}</p>
      <p dir="ltr" className="ltr-clip mt-2 text-lg font-bold font-mono-nums text-ink">
        {value}
      </p>
    </div>
  );
}
