/** Turns a raw ADS-B feed reply into radar's aircraft format, dropping what cannot be trusted. */
import * as v from "valibot";
import type { Aircraft } from "../shared/aircraft.ts";

/** One malformed field is ignored instead of losing the whole plane. */
const lenient = <T>(schema: v.GenericSchema<unknown, T>) =>
  v.fallback(v.optional(schema), undefined);
const number = lenient(v.pipe(v.unknown(), v.number(), v.finite()));
const text = lenient(
  v.pipe(
    v.unknown(),
    v.string(),
    v.trim(),
    v.maxLength(80),
    v.transform((value) => value || undefined),
  ),
);

/** Some transponders fill an unset callsign with @ signs. */
const callsign = lenient(
  v.pipe(
    v.unknown(),
    v.string(),
    v.transform((value) => value.replaceAll("@", "").trim() || undefined),
    v.optional(v.pipe(v.string(), v.maxLength(8))),
  ),
);

const RawAircraft = v.object({
  hex: v.pipe(v.string(), v.trim(), v.regex(/^~?[0-9a-f]{6}$/i)),
  lat: v.pipe(v.number(), v.minValue(-90), v.maxValue(90)),
  lon: v.pipe(v.number(), v.minValue(-180), v.maxValue(180)),
  seen_pos: v.fallback(v.pipe(v.number(), v.minValue(0)), 0),
  alt_baro: lenient(
    v.pipe(v.unknown(), v.union([v.pipe(v.number(), v.finite()), v.literal("ground")])),
  ),
  flight: callsign,
  r: text,
  t: text,
  desc: text,
  ownOp: text,
  squawk: text,
  emergency: text,
  type: text,
  category: text,
  gs: number,
  track: number,
  baro_rate: number,
  alt_geom: number,
  ias: number,
  tas: number,
  mach: number,
  true_heading: number,
  mag_heading: number,
  roll: number,
  oat: number,
  ws: number,
  wd: number,
  nav_altitude_mcp: number,
  nav_heading: number,
  nav_qnh: number,
  nav_modes: lenient(v.pipe(v.unknown(), v.array(v.string()))),
  rssi: number,
  messages: number,
  nic: number,
  nac_p: number,
});

/** Airport vehicles and masts broadcast too. Their category starts with C, or their type says so. */
const NOT_PLANES = new Set(["GND", "SERV", "TWR"]);

function isPlane({ category, t }: v.InferOutput<typeof RawAircraft>): boolean {
  return !category?.startsWith("C") && !NOT_PLANES.has(t ?? "");
}

const RawFeed = v.object({ ac: v.array(v.unknown()) });

function toAircraft(raw: v.InferOutput<typeof RawAircraft>): Aircraft {
  return {
    hex: raw.hex.toLowerCase(),
    lat: raw.lat,
    lon: raw.lon,
    positionAge: raw.seen_pos,
    altitude: raw.alt_baro,
    callsign: raw.flight,
    registration: raw.r,
    type: raw.t,
    model: raw.desc,
    operator: raw.ownOp,
    squawk: raw.squawk,
    emergency: raw.emergency === "none" ? undefined : raw.emergency,
    source: raw.type,
    speed: raw.gs,
    track: raw.track,
    verticalRate: raw.baro_rate,
    gpsAltitude: raw.alt_geom,
    indicatedSpeed: raw.ias,
    trueSpeed: raw.tas,
    mach: raw.mach,
    trueHeading: raw.true_heading,
    magneticHeading: raw.mag_heading,
    roll: raw.roll,
    outsideTemperature: raw.oat,
    windSpeed: raw.ws,
    windDirection: raw.wd,
    selectedAltitude: raw.nav_altitude_mcp,
    selectedHeading: raw.nav_heading,
    pressureSetting: raw.nav_qnh,
    autopilotModes: raw.nav_modes,
    signal: raw.rssi,
    messages: raw.messages,
    positionIntegrity: raw.nic,
    positionAccuracy: raw.nac_p,
  };
}

/** Throws when the reply is not a feed at all. Planes without a valid position are left out. */
export function parseFeed(body: unknown): Aircraft[] {
  return v.parse(RawFeed, body).ac.flatMap((entry) => {
    const result = v.safeParse(RawAircraft, entry);
    return result.success && isPlane(result.output) ? [toAircraft(result.output)] : [];
  });
}
