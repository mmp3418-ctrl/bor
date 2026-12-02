"use client";

import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";

/**
 * Realtime postgres_changes + silent polling + refetch on focus/visibility.
 * Debounces bursts so Admin enable/add syncs quickly without noisy re-renders.
 */
export function useRealtimeRefresh({
  channelName,
  tables,
  onRefresh,
  intervalMs = 25000,
  refreshOnFocus = true,
}: {
  channelName: string;
  tables: string[];
  onRefresh: () => void | Promise<void>;
  intervalMs?: number;
  refreshOnFocus?: boolean;
}) {
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;
  const tablesKey = tables.slice().sort().join("|");

  useEffect(() => {
    let cancelled = false;
    let debounceTimer: number | null = null;
    let inFlight = false;
    let queued = false;
    const tableList = tablesKey.split("|").filter(Boolean);

    const execute = async () => {
      if (cancelled) return;
      if (inFlight) {
        queued = true;
        return;
      }
      inFlight = true;
      try {
        await Promise.resolve(onRefreshRef.current());
      } catch {
        // silent
      } finally {
        inFlight = false;
        if (queued && !cancelled) {
          queued = false;
          schedule(80);
        }
      }
    };

    const schedule = (delay = 180) => {
      if (cancelled) return;
      if (debounceTimer != null) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        debounceTimer = null;
        void execute();
      }, delay);
    };

    let channel = supabase.channel(channelName);
    for (const table of tableList) {
      channel = channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        () => schedule(160),
      );
    }

    channel.subscribe((status) => {
      if (cancelled) return;
      if (status === "SUBSCRIBED") schedule(40);
    });

    const timer = window.setInterval(() => schedule(0), intervalMs);

    const onFocus = () => schedule(0);
    const onVisibility = () => {
      if (document.visibilityState === "visible") schedule(0);
    };

    if (refreshOnFocus) {
      window.addEventListener("focus", onFocus);
      document.addEventListener("visibilitychange", onVisibility);
    }

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      if (debounceTimer != null) window.clearTimeout(debounceTimer);
      if (refreshOnFocus) {
        window.removeEventListener("focus", onFocus);
        document.removeEventListener("visibilitychange", onVisibility);
      }
      void supabase.removeChannel(channel);
    };
  }, [channelName, intervalMs, tablesKey, refreshOnFocus]);
}
