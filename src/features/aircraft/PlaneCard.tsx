/** One plane as a card: the nearest one in the air, or the one picked from a list. */
import { compassPoint, formatNumber } from "../../lib/format.ts";
import type { Point } from "../../lib/geo.ts";
import { useFeed } from "./FeedContext.tsx";
import { isAirborne, sortByDistance } from "./nearbyPlanes.ts";
import { climbArrow, formatAltitude, planeName } from "./plane.ts";
import { RouteLine } from "./RouteLine.tsx";

interface PlaneCardProps {
  from: Point;
  /** Shows the nearest flying plane when this is missing or has left the feed. */
  hex?: string | undefined;
}

export function PlaneCard({ from, hex }: PlaneCardProps) {
  const { snapshot } = useFeed();
  const nearby = sortByDistance(snapshot?.aircraft ?? [], from);
  const picked = nearby.find(({ plane }) => plane.hex === hex);
  const shown = picked ?? nearby.find(({ plane }) => isAirborne(plane));
  if (!shown) return null;
  const { plane, distance, direction } = shown;
  return (
    <section
      aria-label={picked ? "Picked plane" : "Nearest plane"}
      className="shrink-0 border border-edge bg-panel"
    >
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
