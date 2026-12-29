/** Distances, bearings and movement on the globe, in nautical miles and degrees. */

export interface Point {
  lat: number;
  lon: number;
}

const EARTH_RADIUS_NM = 3440.065;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

export function distanceNm(from: Point, to: Point): number {
  const halfLat = Math.sin(toRadians(to.lat - from.lat) / 2);
  const halfLon = Math.sin(toRadians(to.lon - from.lon) / 2);
  const a =
    halfLat ** 2 + Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * halfLon ** 2;
  return 2 * EARTH_RADIUS_NM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Compass direction from one point to another, 0 to 360. */
export function bearing(from: Point, to: Point): number {
  const deltaLon = toRadians(to.lon - from.lon);
  const y = Math.sin(deltaLon) * Math.cos(toRadians(to.lat));
  const x =
    Math.cos(toRadians(from.lat)) * Math.sin(toRadians(to.lat)) -
    Math.sin(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.cos(deltaLon);
  return (toDegrees(Math.atan2(y, x)) + 360) % 360;
}

export function moveAlong(from: Point, heading: number, distance: number): Point {
  const angle = distance / EARTH_RADIUS_NM;
  const lat = toRadians(from.lat);
  const direction = toRadians(heading);
  const newLat = Math.asin(
    Math.sin(lat) * Math.cos(angle) + Math.cos(lat) * Math.sin(angle) * Math.cos(direction),
  );
  const deltaLon = Math.atan2(
    Math.sin(direction) * Math.sin(angle) * Math.cos(lat),
    Math.cos(angle) - Math.sin(lat) * Math.sin(newLat),
  );
  return { lat: toDegrees(newLat), lon: from.lon + toDegrees(deltaLon) };
}
