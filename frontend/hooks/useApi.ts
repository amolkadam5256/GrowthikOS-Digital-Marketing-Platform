import { useCallback, useEffect, useState } from "react";
import { ApiError, OFFLINE } from "@/services/api";

/**
 * Load data from the API. `load` must be a stable function (defined outside the component).
 * When the server cannot be reached it tries again by itself.
 * With `every`, the data is read again after that many milliseconds while the page is in view.
 */
export function useApi<T>(load: () => Promise<T>, every?: number) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    let again: ReturnType<typeof setTimeout> | undefined;
    load()
      .then(
        (result) => {
          if (!active) return;
          setData(result);
          setError(null);
        },
        (err: unknown) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : "Could not load this data.");
          if (err instanceof ApiError && err.code === OFFLINE) again = setTimeout(() => setVersion((v) => v + 1), 5000);
        },
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
      clearTimeout(again);
    };
  }, [load, version]);

  useEffect(() => {
    if (!every) return;
    const timer = setInterval(() => !document.hidden && setVersion((v) => v + 1), every);
    return () => clearInterval(timer);
  }, [every]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, loading, reload };
}
