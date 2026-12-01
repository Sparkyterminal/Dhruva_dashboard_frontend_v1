import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@/Components/AdminKit/toast";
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

const NONE = [];

/** A list for a dropdown: the page still works if it fails, and the user is told. */
export const useOptions = (loader, fallback) => {
  const { data, error } = useLoad(loader, fallback, NONE);
  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);
  return data;
};
