"use client";

import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";

/**
 * Subscribes to Supabase postgres_changes and keeps a silent periodic refresh.
 * Empty tables / channel hiccups never surface as UI connection errors.
 */
export function useRealtimeRefresh({
  channelName,
  tables,
  onRefresh,
  intervalMs = 40000,
}: {
  channelName: string;
  tables: string[];
  onRefresh: () => void | Promise<void>;
  intervalMs?: number;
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
        // silent — empty tables and transient failures stay invisible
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
      // Keep polling even if realtime briefly fails; never show connection UI.
      if (status === "SUBSCRIBED" && !cancelled) {
        // connected — optional no-op
      }
    });

    const timer = window.setInterval(run, intervalMs);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      void supabase.removeChannel(channel);
    };
  }, [channelName, intervalMs, tablesKey]);
}
