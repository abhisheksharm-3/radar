import { useDeferredValue, useState } from "react";
import { useNavigate } from "react-router";
import type { Aircraft } from "../../shared/aircraft.ts";
import { useFeed } from "../features/aircraft/FeedContext.tsx";
import { FeedNotice } from "../features/aircraft/FeedNotice.tsx";
import { sortByDistance } from "../features/aircraft/nearbyPlanes.ts";
import { PlaneTable } from "../features/aircraft/PlaneTable.tsx";
import { PlacePicker } from "../features/view/PlacePicker.tsx";
import { useView } from "../features/view/ViewContext.tsx";

function isFound({ callsign, registration, hex, type }: Aircraft, search: string): boolean {
  const term = search.trim().toLowerCase();
  return [callsign, registration, hex, type].some((text) => text?.toLowerCase().includes(term));
}

export default function DataPage() {
  const { view, goTo, select } = useView();
  const { snapshot, area } = useFeed();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const navigate = useNavigate();

  const all = snapshot?.aircraft ?? [];
  const found = all.filter((plane) => isFound(plane, deferredSearch));

  const openOnMap = (plane: Aircraft) => {
    select({ kind: "plane", hex: plane.hex });
    goTo(plane);
    navigate("/tracking");
  };

  return (
    <div className="flex h-full flex-col">
      <title>Data - Radar</title>
      <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3 border-b p-4">
        <h1 className="font-display text-title text-bright">
          {found.length} planes within {area.radius} nm
        </h1>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <PlacePicker />
          <input
            type="search"
            aria-label="Search planes"
            placeholder="Callsign or registration"
            className="h-10 w-64 max-w-full border border-edge bg-void px-3 text-bright placeholder:text-dim"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>
      <div className="min-h-0 grow overflow-auto">
        <div className="has-[p]:m-4">
          <FeedNotice />
        </div>
        {all.length > 0 && found.length === 0 && (
          <p className="p-4">No plane here matches "{deferredSearch}".</p>
        )}
        {found.length > 0 && (
          <PlaneTable planes={sortByDistance(found, view)} onSelect={openOnMap} />
        )}
      </div>
    </div>
  );
}
