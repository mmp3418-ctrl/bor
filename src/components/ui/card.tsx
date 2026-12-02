"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const cardVariants = cva(
  "relative z-0 min-w-0 overflow-hidden rounded-2xl border border-[var(--border)] shadow-[var(--shadow-soft)]",
  {
    variants: {
      variant: {
        solid: "bg-white dark:bg-[#111923]",
        muted: "bg-[var(--surface-muted)]",
        panel: "relative z-10 bg-white dark:bg-[#111923]",
      },
      padding: {
        none: "p-0",
        sm: "p-4",
        md: "p-5",
        lg: "p-6 sm:p-8",
      },
    },
    defaultVariants: {
      variant: "solid",
      padding: "md",
    },
  },
);

export function Card({
  className,
  variant,
  padding,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof cardVariants>) {
  return <div className={cn(cardVariants({ variant, padding }), className)} {...props} />;
}

export { cardVariants };
