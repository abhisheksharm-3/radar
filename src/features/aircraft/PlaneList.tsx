/** The rack of flight strips beside the map. It is also the keyboard way to pick a plane. */
import type { Aircraft } from "../../../shared/aircraft.ts";
import { formatNumber } from "../../lib/format.ts";
import type { Point } from "../../lib/geo.ts";
import { flyingFirst, sortByDistance } from "./nearbyPlanes.ts";
import { PlaneStrip } from "./PlaneStrip.tsx";

const LONGEST_LIST = 60;

interface PlaneListProps {
  planes: Aircraft[];
  from: Point;
  isFiltered: boolean;
  onSelect: (plane: Aircraft) => void;
}

export function PlaneList({ planes, from, isFiltered, onSelect }: PlaneListProps) {
  const nearby = flyingFirst(sortByDistance(planes, from));
  const hidden = nearby.length - LONGEST_LIST;

  if (nearby.length === 0) {
    return (
      <p className="p-4 text-dim">
        {isFiltered ? "No planes match these filters." : "Planes in range are listed here."}
      </p>
    );
  }
  return (
    <>
      <ul className="divide-y">
        {nearby.slice(0, LONGEST_LIST).map((entry) => (
          <li key={entry.plane.hex}>
            <button
              type="button"
              className="block w-full hover:bg-raised focus-visible:-outline-offset-2"
              onClick={() => onSelect(entry.plane)}
            >
              <PlaneStrip {...entry} />
            </button>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <p className="border-t p-4 text-sm text-dim">
          {formatNumber(hidden)} more are farther away or parked. The Data page lists them all.
        </p>
      )}
    </>
  );
}
