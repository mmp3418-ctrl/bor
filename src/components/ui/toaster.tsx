"use client";

import { Toaster as SonnerToaster } from "sonner";
import { useApp } from "@/context/AppProviders";

export function AppToaster() {
  const { theme } = useApp();
  return (
    <SonnerToaster
      theme={theme}
      position="top-center"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "border border-[var(--border)] bg-white text-[#0F172A] shadow-[var(--shadow-soft)] dark:bg-[#111923] dark:text-[#F1F5F9]",
          description: "text-[#475569] dark:text-[#94A3B8]",
        },
      }}
    />
  );
}
