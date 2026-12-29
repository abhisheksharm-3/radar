/** Names the state of the live feed, so no screen is ever silently empty. */
import { useNow } from "../../lib/hooks.ts";
import { useFeed } from "./FeedContext.tsx";

/** The fallback feed is refreshed once a minute, so anything older than this is late. */
const STALE_MS = 90_000;

export type FeedStatus = "loading" | "live" | "backup" | "stale" | "down" | "offline";

export function useFeedStatus(): { status: FeedStatus; ageMs: number | undefined } {
  const { snapshot, hasFailed, isOnline } = useFeed();
  const now = useNow();
  const ageMs = snapshot && Math.max(0, now - snapshot.fetchedAt);

  if (!isOnline) return { status: "offline", ageMs };
  if (!snapshot || ageMs === undefined) return { status: hasFailed ? "down" : "loading", ageMs };
  if (ageMs > STALE_MS) return { status: "stale", ageMs };
  return { status: snapshot.source === "adsb.fi" ? "live" : "backup", ageMs };
}
