/** The closest plane in the air and where it is going: what you would hear overhead. */

import { compassPoint, formatNumber } from "../../lib/format.ts";
import type { Point } from "../../lib/geo.ts";
import { useFeed } from "./FeedContext.tsx";
import { isAirborne, sortByDistance } from "./nearbyPlanes.ts";
import { climbArrow, formatAltitude, planeName } from "./plane.ts";
import { RouteLine } from "./RouteLine.tsx";

export function NearestPlane({ from }: { from: Point }) {
  const { snapshot } = useFeed();
  const airborne = (snapshot?.aircraft ?? []).filter(isAirborne);
  const nearest = sortByDistance(airborne, from)[0];
  if (!nearest) return null;
  const { plane, distance, direction } = nearest;
  return (
    <section aria-label="Nearest plane" className="border border-edge bg-panel">
      <div className="flex items-baseline justify-between gap-4 border-b px-4 py-3">
        <h2 className="truncate font-display text-title text-phosphor">{planeName(plane)}</h2>
        <p className="shrink-0 text-sm text-dim tabular-nums">
          {formatNumber(distance)} nm {compassPoint(direction)}
        </p>
      </div>
      <div className="px-4 py-3">
        <RouteLine plane={plane} />
      </div>
      <p className="border-t px-4 py-3 text-sm tabular-nums">
        {plane.model ?? plane.type ?? "Unknown type"}, {formatAltitude(plane)}
        {climbArrow(plane) && ` ${climbArrow(plane)}`}
        {plane.speed !== undefined && `, ${formatNumber(plane.speed)} kt`}
      </p>
    </section>
  );
}
