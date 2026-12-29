/** One polling loop for live planes, shared by every screen that shows them. */
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createContext, type ReactNode, use } from "react";
import { useLocation } from "react-router";
import { type Snapshot, SnapshotSchema } from "../../../shared/aircraft.ts";
import {
  type Area,
  areaQuery,
  GUARANTEED_COVER_NM,
  type Radius,
  snapArea,
} from "../../../shared/area.ts";
import { useOnline } from "../../lib/hooks.ts";
import { requestJson } from "../../lib/request.ts";
import { useView, type View } from "../view/ViewContext.tsx";

const POLL_MS = 15_000;
const LONGEST_POLL_MS = 120_000;

let failuresInARow = 0;

async function loadSnapshot(area: Area, signal: AbortSignal): Promise<Snapshot> {
  try {
    const snapshot = await requestJson(`/api/aircraft?${areaQuery(area)}`, SnapshotSchema, signal);
    failuresInARow = 0;
    return snapshot;
  } catch (error) {
    if (!signal.aborted) failuresInARow += 1;
    throw error;
  }
}

function radiusFor(pathname: string, view: View): Radius {
  if (pathname === "/data") return 250;
  if (pathname === "/tracking" && view.reachNm > GUARANTEED_COVER_NM[100]) return 250;
  return 100;
}

interface FeedState {
  area: Area;
  snapshot: Snapshot | undefined;
  hasFailed: boolean;
  isOnline: boolean;
  retry: () => void;
}

const FeedContext = createContext<FeedState | null>(null);

/** Polling waits while the tab is hidden and doubles its pause after each failure in a row. */
export function FeedProvider({ children }: { children: ReactNode }) {
  const { view } = useView();
  const { pathname } = useLocation();
  const isOnline = useOnline();
  const area = snapArea(view.lat, view.lon, radiusFor(pathname, view));

  const { data, isError, refetch } = useQuery({
    queryKey: ["aircraft", areaQuery(area)],
    queryFn: ({ signal }) => loadSnapshot(area, signal),
    enabled: pathname !== "/about",
    refetchInterval: () => Math.min(POLL_MS * 2 ** failuresInARow, LONGEST_POLL_MS),
    staleTime: POLL_MS - 1_000,
    retry: false,
    placeholderData: keepPreviousData,
  });
  const retry = () => void refetch();

  return (
    <FeedContext value={{ area, snapshot: data, hasFailed: isError, isOnline, retry }}>
      {children}
    </FeedContext>
  );
}

export function useFeed(): FeedState {
  const state = use(FeedContext);
  if (!state) throw new Error("useFeed needs a FeedProvider above it");
  return state;
}
