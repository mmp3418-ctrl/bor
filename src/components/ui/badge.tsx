"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex max-w-full items-center gap-1 truncate rounded-md px-2 py-0.5 text-[11px] font-semibold",
  {
    variants: {
      variant: {
        default: "bg-[var(--surface-muted)] text-[#0F172A] dark:text-[#F1F5F9]",
        primary: "bg-[var(--primary-soft)] text-[var(--primary)]",
        secondary: "bg-[var(--secondary-soft)] text-[var(--secondary)]",
        success: "bg-[var(--success-soft)] text-[var(--success)]",
        danger: "bg-[var(--danger-soft)] text-[var(--danger)]",
        solid: "bg-[var(--primary)] text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
