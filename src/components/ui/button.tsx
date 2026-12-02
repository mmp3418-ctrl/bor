"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot as SlotPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

const Slot = SlotPrimitive.Root;

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--primary)_35%,transparent)] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-[var(--primary)] text-white hover:opacity-90",
        secondary:
          "border border-[color-mix(in_srgb,var(--secondary)_35%,var(--border))] bg-[var(--secondary-soft)] text-[var(--secondary)] hover:opacity-90",
        outline:
          "border border-[var(--border)] bg-[var(--surface)] text-[#0F172A] hover:border-[var(--primary)] hover:text-[var(--primary)] dark:text-[#F1F5F9]",
        ghost:
          "bg-transparent text-[#475569] hover:bg-[var(--surface-muted)] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]",
        soft: "bg-[var(--surface-muted)] text-[#475569] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 py-2",
        lg: "h-11 px-5 py-3",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
