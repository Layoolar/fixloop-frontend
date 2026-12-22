"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "./api";

/**
 * Fetches `path` on mount, whenever `path` changes, on `reload()`, and every `intervalMs` if set.
 * State is only set from promise callbacks, never synchronously inside the effect.
 */
export function useApi<T>(path: string, intervalMs = 0) {
  const [state, setState] = useState<{ data: T | null; error: string; path: string | null }>({ data: null, error: "", path: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const run = () =>
      api<T>(path).then(
        (data) => {
          if (!cancelled) setState({ data, error: "", path });
        },
        (err: unknown) => {
          if (!cancelled) setState((s) => ({ ...s, error: errorMessage(err) }));
        },
      );
    void run();
    const timer = intervalMs > 0 ? setInterval(run, intervalMs) : undefined;
    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
  }, [path, intervalMs, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  // Data from a previous path is not shown as if it belonged to the new one.
  const data = state.path === path ? state.data : null;
  return { data, error: state.error, reload };
}
