"use client";

import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";

/**
 * Subscribes to Supabase postgres_changes for the given tables and
 * also runs a safe periodic refresh as a fallback if Realtime drops.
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
    channel.subscribe();

    const timer = window.setInterval(run, intervalMs);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      void supabase.removeChannel(channel);
    };
  }, [channelName, intervalMs, tablesKey]);
}
