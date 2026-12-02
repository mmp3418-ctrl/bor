"use client";

export function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="surface-card rounded-2xl p-4">
      <p className="text-xs font-medium text-muted-ink">{label}</p>
      <p className="mt-2 text-lg font-bold font-mono-nums text-ink">{value}</p>
    </div>
  );
}
