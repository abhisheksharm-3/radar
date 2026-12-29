/** How radar writes numbers, places and times. */
import type { Point } from "./geo.ts";

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

export const formatNumber = (value: number) => whole.format(value);

export function formatAge(milliseconds: number): string {
  const seconds = Math.max(0, Math.round(milliseconds / 1_000));
  return seconds < 100 ? `${seconds} s` : `${Math.round(seconds / 60)} min`;
}

export function formatPoint({ lat, lon }: Point): string {
  const northSouth = `${Math.abs(lat).toFixed(1)}°${lat < 0 ? "S" : "N"}`;
  return `${northSouth} ${Math.abs(lon).toFixed(1)}°${lon < 0 ? "W" : "E"}`;
}

export const compassPoint = (degrees: number) => COMPASS[Math.round(degrees / 45) % 8] ?? "N";

export const utcTime = (time: number) => new Date(time).toISOString().slice(11, 19);
