/** Facts worked out from one aircraft: its name, its band, its alarms and where it is now. */
import type { Aircraft } from "../../../shared/aircraft.ts";
import { formatNumber } from "../../lib/format.ts";
import { moveAlong, type Point } from "../../lib/geo.ts";

const HIGH_FEET = 10_000;
const LONGEST_GUESS_SECONDS = 60;
const EMERGENCY_SQUAWKS: Record<string, string> = {
  "7500": "Hijack",
  "7600": "Radio failure",
  "7700": "Emergency",
};

export type Band = "ground" | "low" | "high";

export const planeName = (plane: Aircraft) =>
  plane.callsign ?? plane.registration ?? plane.hex.toUpperCase();

export function altitudeBand({ altitude }: Aircraft): Band {
  if (altitude === "ground") return "ground";
  return (altitude ?? 0) >= HIGH_FEET ? "high" : "low";
}

export function emergencyOf(plane: Aircraft): string | undefined {
  const bySquawk = EMERGENCY_SQUAWKS[plane.squawk ?? ""];
  return bySquawk ?? (plane.emergency ? "Emergency" : undefined);
}

export function formatAltitude({ altitude }: Aircraft): string {
  if (altitude === undefined) return "no altitude";
  return altitude === "ground" ? "ground" : `${formatNumber(altitude)} ft`;
}

export function climbArrow({ verticalRate = 0 }: Aircraft): string {
  if (Math.abs(verticalRate) < 200) return "";
  return verticalRate > 0 ? "↑" : "↓";
}

/** Moves a plane along its last known track, for at most a minute after its last report. */
export function estimatePosition(plane: Aircraft, fetchedAt: number, now: number): Point {
  const { speed, track, altitude, positionAge } = plane;
  if (speed === undefined || track === undefined || altitude === "ground") return plane;
  const seconds = Math.min(LONGEST_GUESS_SECONDS, (now - fetchedAt) / 1_000 + positionAge);
  return seconds > 0 ? moveAlong(plane, track, (speed * seconds) / 3_600) : plane;
}
