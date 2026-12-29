/** The format and file layout of the airport data in public/airports. */
import * as v from "valibot";

const TILE_DEGREES = 10;

const text = v.optional(v.string());

const AirportRowSchema = v.tuple([
  v.string(),
  v.string(),
  v.string(),
  v.number(),
  v.number(),
  v.picklist(["large", "medium", "small"]),
]);

/** ICAO or local code, IATA code, name, latitude, longitude, size. */
export type AirportRow = v.InferOutput<typeof AirportRowSchema>;
export const AirportRowsSchema = v.array(AirportRowSchema);

const AirportDetailSchema = v.object({
  town: text,
  country: text,
  elevationFt: v.optional(v.number()),
  link: v.optional(v.pipe(v.string(), v.regex(/^https?:\/\//))),
  runways: v.optional(v.array(v.object({ name: v.string(), lengthFt: v.number(), surface: text }))),
  radio: v.optional(v.array(v.object({ name: v.string(), mhz: v.string() }))),
  beacons: v.optional(v.array(v.object({ name: v.string(), type: v.string(), khz: v.string() }))),
});
export type AirportDetail = v.InferOutput<typeof AirportDetailSchema>;
export const AirportDetailsSchema = v.record(v.string(), AirportDetailSchema);

export function tileOf(lat: number, lon: number): string {
  const row = Math.min(17, Math.floor((lat + 90) / TILE_DEGREES));
  const column = Math.min(35, Math.floor((lon + 180) / TILE_DEGREES));
  return `${row}_${column}`;
}

function steps(from: number, to: number): number[] {
  const count = Math.max(0, Math.ceil((to - from) / TILE_DEGREES));
  return Array.from({ length: count + 1 }, (_, index) => Math.min(to, from + index * TILE_DEGREES));
}

/** Every tile touching the box. A box that crosses the date line is cut off there. */
export function tilesIn(west: number, south: number, east: number, north: number): string[] {
  const lats = steps(Math.max(south, -90), Math.min(north, 90));
  const lons = steps(Math.max(west, -180), Math.min(east, 180));
  return [...new Set(lats.flatMap((lat) => lons.map((lon) => tileOf(lat, lon))))];
}
