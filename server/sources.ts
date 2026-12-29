/** The only flight feeds radar may call, best first. */
import type { FeedName } from "../shared/aircraft.ts";
import type { Area } from "../shared/area.ts";

export interface Source {
  name: FeedName;
  url: (area: Area) => string;
  /** Shortest pause between two requests from one running copy of the function. */
  gapMs: number;
  /** How long one reply is reused for the same area. */
  freshMs: number;
}

/**
 * adsb.fi allows 1 request a second, and 1.3 leaves room for uneven network delays. adsb.lol allows 500 a day per address, so its replies are
 * kept four times as long.
 */
export const SOURCES: Source[] = [
  {
    name: "adsb.fi",
    url: ({ lat, lon, radius }) =>
      `https://opendata.adsb.fi/api/v3/lat/${lat}/lon/${lon}/dist/${radius}`,
    gapMs: 1_300,
    freshMs: 15_000,
  },
  {
    name: "adsb.lol",
    url: ({ lat, lon, radius }) => `https://api.adsb.lol/v2/point/${lat}/${lon}/${radius}`,
    gapMs: 10_000,
    freshMs: 60_000,
  },
];
