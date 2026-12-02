"use client";

import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";

/**
 * Realtime postgres_changes + silent polling + refetch on focus/visibility.
 * Ensures Admin Dashboard stock enable/add updates appear immediately.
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
    const tableList = tablesKey.split("|").filter(Boolean);

    const run = () => {
      if (cancelled) return;
      void Promise.resolve(onRefreshRef.current()).catch(() => {
        // silent
      });
    };

    let channel = supabase.channel(channelName);
    for (const table of tableList) {
      channel = channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        () => run(),
      );
    }

    channel.subscribe((status) => {
      if (cancelled) return;
      if (status === "SUBSCRIBED") {
        run();
      }
    });

    const timer = window.setInterval(run, intervalMs);

    const onFocus = () => run();
    const onVisibility = () => {
      if (document.visibilityState === "visible") run();
    };

    if (refreshOnFocus) {
      window.addEventListener("focus", onFocus);
      document.addEventListener("visibilitychange", onVisibility);
    }

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      if (refreshOnFocus) {
        window.removeEventListener("focus", onFocus);
        document.removeEventListener("visibilitychange", onVisibility);
      }
      void supabase.removeChannel(channel);
    };
  }, [channelName, intervalMs, tablesKey, refreshOnFocus]);
}
