/** Orders planes by distance from a point, nearest first. */
import type { Aircraft } from "../../../shared/aircraft.ts";
import { bearing, distanceNm, type Point } from "../../lib/geo.ts";
import type { NearbyPlane } from "./PlaneStrip.tsx";

export function sortByDistance(planes: Aircraft[], from: Point): NearbyPlane[] {
  return planes
    .map((plane) => ({
      plane,
      distance: distanceNm(from, plane),
      direction: bearing(from, plane),
    }))
    .sort((a, b) => a.distance - b.distance);
}

export const isAirborne = ({ altitude }: Aircraft) => altitude !== "ground";

/** Flying planes first, so a busy airport's parked ones do not fill the list. */
export function flyingFirst(nearby: NearbyPlane[]): NearbyPlane[] {
  const flying = nearby.filter(({ plane }) => isAirborne(plane));
  const parked = nearby.filter(({ plane }) => !isAirborne(plane));
  return [...flying, ...parked];
}
