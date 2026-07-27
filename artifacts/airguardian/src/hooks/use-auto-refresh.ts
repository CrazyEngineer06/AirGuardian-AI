import { useCallback, useEffect, useRef, useState } from "react";

export const REFRESH_INTERVAL_MS = 60_000;

type AutoRefreshState<T> = {
  data: T | null;
  error: string;
  lastUpdated: Date | null;
  refreshing: boolean;
  refresh: () => void;
};

/**
 * Runs `fetcher` on mount and then on a fixed interval.
 *
 * The backend caches upstream readings for 10 minutes, so polling more often
 * than that is cheap — it just keeps the view from going stale on a wall
 * display that nobody reloads. Errors keep the previous data on screen rather
 * than blanking a dashboard someone may be acting on.
 */
export function useAutoRefresh<T>(
  fetcher: () => Promise<T>,
  deps: unknown[] = [],
  intervalMs: number = REFRESH_INTERVAL_MS,
  enabled: boolean = true
): AutoRefreshState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const result = await fetcherRef.current();
      setData(result);
      setLastUpdated(new Date());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const run = () => {
      if (!cancelled) void load();
    };
    run();
    const timer = window.setInterval(run, intervalMs);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, intervalMs, enabled, ...deps]);

  return { data, error, lastUpdated, refreshing, refresh: load };
}
