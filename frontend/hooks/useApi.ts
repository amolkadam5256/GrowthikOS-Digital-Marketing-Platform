import { useCallback, useEffect, useState } from "react";

/** Load data from the API. `load` must be a stable function (defined outside the component). */
export function useApi<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    load()
      .then(
        (result) => {
          if (!active) return;
          setData(result);
          setError(null);
        },
        (err: unknown) => active && setError(err instanceof Error ? err.message : "Could not load this data."),
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, loading, reload };
}
