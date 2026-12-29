import { lazy, Suspense, useEffect, useEffectEvent, useState } from "react";
import { useSearchParams } from "react-router";
import type { Aircraft, Snapshot } from "../../shared/aircraft.ts";
import { AircraftPanel } from "../features/aircraft/AircraftPanel.tsx";
import { useFeed } from "../features/aircraft/FeedContext.tsx";
import { FeedNotice } from "../features/aircraft/FeedNotice.tsx";
import { countActive, matches, NO_FILTERS } from "../features/aircraft/filters.ts";
import { PlaneFilters } from "../features/aircraft/PlaneFilters.tsx";
import { PlaneList } from "../features/aircraft/PlaneList.tsx";
import { AirportPanel } from "../features/airports/AirportPanel.tsx";
import { PlacePicker } from "../features/view/PlacePicker.tsx";
import { useView } from "../features/view/ViewContext.tsx";
import { WallPanel } from "../features/wall/WallPanel.tsx";
import { WallSweep } from "../features/wall/WallSweep.tsx";
import { useNow } from "../lib/hooks.ts";

const RadarMap = lazy(() => import("../features/map/RadarMap.tsx"));

interface Contact {
  plane: Aircraft;
  heardAt: number;
}

/** The picked plane's newest report, kept after the plane leaves the feed. */
function useContact(snapshot: Snapshot | undefined, hex: string | undefined): Contact | undefined {
  const [contact, setContact] = useState<Contact>();
  const plane = snapshot?.aircraft.find((candidate) => candidate.hex === hex);
  if (snapshot && plane && contact?.plane !== plane) {
    setContact({ plane, heardAt: snapshot.fetchedAt });
  }
  return contact?.plane.hex === hex ? contact : undefined;
}

export default function TrackingPage() {
  const { view, goTo, selection, select } = useView();
  const { snapshot } = useFeed();
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [isFollowing, setIsFollowing] = useState(true);
  const [isRainOn, setIsRainOn] = useState(false);
  const [isDockOpen, setIsDockOpen] = useState(true);
  const now = useNow();

  const isWall = params.has("wall");
  const selectedHex = selection?.kind === "plane" ? selection.hex : undefined;
  const contact = useContact(snapshot, selectedHex);
  const planes = (snapshot?.aircraft ?? []).filter(
    (plane) => plane.hex === selectedHex || matches(plane, filters),
  );
  const isInFeed = planes.some(({ hex }) => hex === selectedHex);

  const pickPlane = (hex: string) => {
    select({ kind: "plane", hex });
    setIsFollowing(true);
    setIsDockOpen(true);
  };
  const closePanel = () => select(null);
  const setWall = (isOn: boolean) => {
    closePanel();
    setParams(isOn ? { wall: "" } : {});
  };

  const followContact = useEffectEvent(() => {
    if (contact && isFollowing && !isWall) goTo(contact.plane);
  });
  useEffect(() => {
    if (contact && isFollowing) followContact();
  }, [contact, isFollowing]);

  return (
    <div
      className={`grid h-full grid-rows-[minmax(0,1fr)_auto] md:grid-rows-1 ${isWall ? "md:grid-cols-[420px_1fr]" : "md:grid-cols-[360px_1fr]"}`}
    >
      <title>{isWall ? "Wall display - Radar" : "Map - Radar"}</title>
      <h1 className="sr-only">Live map</h1>

      <div className="relative min-w-0 overflow-hidden md:order-2">
        <Suspense fallback={<p className="label p-6 text-dim">Loading the map</p>}>
          <RadarMap
            planes={planes}
            isRainOn={isRainOn}
            onDrag={() => setIsFollowing(false)}
            onPickPlane={pickPlane}
          />
        </Suspense>
        {isWall ? (
          <WallSweep onExit={() => setWall(false)} />
        ) : (
          <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-col items-end gap-2">
            <div className="pointer-events-auto flex max-w-full flex-wrap justify-end gap-2">
              <PlacePicker />
              <button
                type="button"
                className="control"
                aria-pressed={isRainOn}
                onClick={() => setIsRainOn(!isRainOn)}
              >
                Rain
              </button>
              <button type="button" className="control" onClick={() => setWall(true)}>
                Wall
              </button>
            </div>
            <FeedNotice />
          </div>
        )}
      </div>

      {isWall ? (
        <WallPanel />
      ) : (
        <aside
          aria-label="Planes"
          className="flex max-h-[48dvh] min-h-0 flex-col border-t bg-panel md:max-h-none md:border-t-0 md:border-r"
        >
          <button
            type="button"
            className="label min-h-11 shrink-0 border-b px-4 text-left hover:text-phosphor md:hidden"
            aria-expanded={isDockOpen}
            onClick={() => setIsDockOpen(!isDockOpen)}
          >
            {isDockOpen ? "Hide panel" : `Show ${planes.length} planes`}
          </button>
          <div className={`min-h-0 overflow-y-auto ${isDockOpen ? "" : "max-md:hidden"}`}>
            {selection?.kind === "airport" && (
              <AirportPanel airport={selection.airport} onClose={closePanel} />
            )}
            {contact && (
              <AircraftPanel
                key={contact.plane.hex}
                plane={contact.plane}
                lostForMs={isInFeed ? undefined : now - contact.heardAt}
                isFollowing={isFollowing}
                onFollow={setIsFollowing}
                onClose={closePanel}
              />
            )}
            {!contact && selection?.kind !== "airport" && (
              <>
                <PlaneFilters filters={filters} onChange={setFilters} />
                <PlaneList
                  planes={planes}
                  from={view}
                  isFiltered={countActive(filters) > 0}
                  onSelect={({ hex }) => pickPlane(hex)}
                />
              </>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
