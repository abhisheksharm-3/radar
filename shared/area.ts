/** The search areas radar may ask a flight feed for, rounded so nearby visitors share one request. */

export type Radius = 100 | 250;

export interface Area {
  lat: number;
  lon: number;
  radius: Radius;
}

const CELL_DEGREES: Record<Radius, number> = { 100: 1, 250: 2 };

/** Distance in nautical miles that a rounded area still covers around the original point. */
export const GUARANTEED_COVER_NM: Record<Radius, number> = { 100: 57, 250: 165 };

/** Adding zero turns negative zero into zero, so both spell the same cache key. */
function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step + 0;
}

export function snapArea(lat: number, lon: number, radius: Radius): Area {
  const step = CELL_DEGREES[radius];
  const snappedLon = roundTo(lon, step);
  return {
    lat: roundTo(lat, step),
    lon: snappedLon === 180 ? -180 : snappedLon,
    radius,
  };
}

function readNumber(params: URLSearchParams, name: string, limit: number): number | null {
  const text = params.get(name);
  if (text === null || !/^-?\d{1,3}(\.\d+)?$/.test(text)) return null;
  const value = Number(text);
  return Math.abs(value) <= limit ? value : null;
}

/** Returns null for anything but an in-range point and an allowed radius. */
export function parseArea(params: URLSearchParams): Area | null {
  const lat = readNumber(params, "lat", 90);
  const lon = readNumber(params, "lon", 180);
  const radius = params.get("radius");
  if (lat === null || lon === null || (radius !== "100" && radius !== "250")) return null;
  return snapArea(lat, lon, radius === "100" ? 100 : 250);
}

export function areaQuery(area: Area): string {
  return `lat=${area.lat}&lon=${area.lon}&radius=${area.radius}`;
}
