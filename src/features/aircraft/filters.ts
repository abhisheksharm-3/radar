/** Which planes the visitor wants to see. */
import type { Aircraft } from "../../../shared/aircraft.ts";

export const HIGHEST_FEET = 60_000;

export interface Filters {
  minAltitude: number;
  maxAltitude: number;
  minSpeed: number;
  squawk: string;
}

export const NO_FILTERS: Filters = {
  minAltitude: 0,
  maxAltitude: HIGHEST_FEET,
  minSpeed: 0,
  squawk: "",
};

export function countActive(filters: Filters): number {
  return [
    filters.minAltitude > 0,
    filters.maxAltitude < HIGHEST_FEET,
    filters.minSpeed > 0,
    filters.squawk !== "",
  ].filter(Boolean).length;
}

export function matches(plane: Aircraft, filters: Filters): boolean {
  const altitude = typeof plane.altitude === "number" ? plane.altitude : 0;
  return (
    altitude >= filters.minAltitude &&
    altitude <= filters.maxAltitude &&
    (plane.speed ?? 0) >= filters.minSpeed &&
    (plane.squawk ?? "").startsWith(filters.squawk)
  );
}
