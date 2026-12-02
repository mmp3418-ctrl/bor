"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <Card variant="solid" padding="sm" className={cn("min-w-0", className)}>
      <p className="truncate text-xs font-medium text-[#475569] dark:text-[#94A3B8]">{label}</p>
      <p
        dir="ltr"
        className="mt-2 block truncate text-start text-lg font-bold font-mono-nums tabular-nums text-[#0F172A] dark:text-[#F1F5F9]"
      >
        {value}
      </p>
    </Card>
  );
}
