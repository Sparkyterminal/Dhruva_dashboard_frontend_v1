import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "./hotelRules";

/**
 * Runs `loader` when it changes and keeps loading / error state. A slow, outdated reply never
 * overwrites a newer one. `loader` must be wrapped in useCallback.
 */
export const useLoad = (loader, fallback, initial) => {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const run = ++latest.current;
    setLoading(true);
    setError("");
    try {
      const result = await loader();
      if (run === latest.current) setData(result);
    } catch (err) {
      if (run === latest.current) setError(errorMessage(err, fallback));
    } finally {
      if (run === latest.current) setLoading(false);
    }
  }, [loader, fallback]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
};
