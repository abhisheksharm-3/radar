/** Busy skies to jump to. Coverage in each was checked by hand. */
import type { Point } from "../../lib/geo.ts";

interface Place extends Point {
  name: string;
}

export const HOME_PLACE: Place = { name: "London", lat: 51.47, lon: -0.45 };

export const PLACES: Place[] = [
  HOME_PLACE,
  { name: "Delhi", lat: 28.56, lon: 77.1 },
  { name: "Mumbai", lat: 19.09, lon: 72.87 },
  { name: "Bengaluru", lat: 13.2, lon: 77.71 },
  { name: "Frankfurt", lat: 50.03, lon: 8.56 },
  { name: "New York", lat: 40.64, lon: -73.78 },
  { name: "Dallas", lat: 32.9, lon: -97.04 },
];

export function placeNear(point: Point): Place | undefined {
  return PLACES.find(
    (place) => Math.abs(place.lat - point.lat) < 0.3 && Math.abs(place.lon - point.lon) < 0.3,
  );
}
