/** Small hooks that connect React to the clock, the network and media queries. */
import { useEffect, useState, useSyncExternalStore } from "react";

export function useNow(everyMs = 1_000): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(timer);
  }, [everyMs]);
  return now;
}

function subscribeToNetwork(onChange: () => void): () => void {
  const listeners = new AbortController();
  addEventListener("online", onChange, { signal: listeners.signal });
  addEventListener("offline", onChange, { signal: listeners.signal });
  return () => listeners.abort();
}

export function useOnline(): boolean {
  return useSyncExternalStore(subscribeToNetwork, () => navigator.onLine);
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => matchMedia(query).matches,
  );
}
