/** One plane as a flight strip, like the paper slips controllers slide along a rack. */
import type { Aircraft } from "../../../shared/aircraft.ts";
import { compassPoint, formatNumber } from "../../lib/format.ts";
import { altitudeBand, climbArrow, emergencyOf, formatAltitude, planeName } from "./plane.ts";

const BAND_COLORS = { ground: "bg-edge", low: "bg-low", high: "bg-phosphor" };

export interface NearbyPlane {
  plane: Aircraft;
  distance: number;
  direction: number;
}

export function PlaneStrip({ plane, distance, direction }: NearbyPlane) {
  const alarm = emergencyOf(plane);
  return (
    <span className="grid grid-cols-[4px_1fr_auto] items-center gap-x-3 py-2 pr-3 text-left">
      <span
        className={`row-span-2 h-full ${alarm ? "bg-alarm" : BAND_COLORS[altitudeBand(plane)]}`}
      />
      <span className="truncate font-semibold text-bright">{planeName(plane)}</span>
      <span className="text-right tabular-nums">
        {climbArrow(plane)} {formatAltitude(plane)}
      </span>
      <span className="truncate text-sm text-dim">
        {alarm ? <span className="text-alarm">{alarm}</span> : (plane.type ?? "Unknown type")}
      </span>
      <span className="text-right text-sm text-dim tabular-nums">
        {formatNumber(distance)} nm {compassPoint(direction)}
      </span>
    </span>
  );
}
