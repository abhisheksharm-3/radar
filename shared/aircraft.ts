/** The one aircraft format the server sends and the browser reads. */
import * as v from "valibot";

const number = v.optional(v.number());
const text = v.optional(v.string());

export const AircraftSchema = v.object({
  hex: v.string(),
  lat: v.number(),
  lon: v.number(),
  positionAge: v.number(),
  altitude: v.optional(v.union([v.number(), v.literal("ground")])),
  callsign: text,
  registration: text,
  type: text,
  model: text,
  operator: text,
  squawk: text,
  emergency: text,
  source: text,
  speed: number,
  track: number,
  verticalRate: number,
  gpsAltitude: number,
  indicatedSpeed: number,
  trueSpeed: number,
  mach: number,
  trueHeading: number,
  magneticHeading: number,
  roll: number,
  outsideTemperature: number,
  windSpeed: number,
  windDirection: number,
  selectedAltitude: number,
  selectedHeading: number,
  pressureSetting: number,
  autopilotModes: v.optional(v.array(v.string())),
  signal: number,
  messages: number,
  positionIntegrity: number,
  positionAccuracy: number,
});

export type Aircraft = v.InferOutput<typeof AircraftSchema>;

const FEED_NAMES = ["adsb.fi", "adsb.lol"] as const;
export type FeedName = (typeof FEED_NAMES)[number];

export const SnapshotSchema = v.object({
  source: v.picklist(FEED_NAMES),
  fetchedAt: v.number(),
  aircraft: v.array(AircraftSchema),
});

export type Snapshot = v.InferOutput<typeof SnapshotSchema>;
