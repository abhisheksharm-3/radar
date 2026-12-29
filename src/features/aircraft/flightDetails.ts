/** Aircraft records, photos and usual routes from adsbdb. */
import { useQuery } from "@tanstack/react-query";
import * as v from "valibot";
import type { Aircraft } from "../../../shared/aircraft.ts";
import { distanceNm, type Point } from "../../lib/geo.ts";
import { requestJsonOrNull } from "../../lib/request.ts";

const API = "https://api.adsbdb.com/v0";
const ONE_HOUR_MS = 3_600_000;

const AirframeSchema = v.object({
  response: v.object({
    aircraft: v.object({
      type: v.string(),
      manufacturer: v.string(),
      registered_owner: v.string(),
      url_photo: v.fallback(
        v.nullable(v.pipe(v.string(), v.regex(/^https:\/\/([a-z]+\.)?airport-data\.com\//))),
        null,
      ),
    }),
  }),
});

const RouteAirportSchema = v.object({
  iata_code: v.string(),
  municipality: v.string(),
  latitude: v.number(),
  longitude: v.number(),
});

const RouteSchema = v.object({
  response: v.object({
    flightroute: v.object({
      airline: v.nullable(v.object({ name: v.string() })),
      origin: RouteAirportSchema,
      destination: RouteAirportSchema,
    }),
  }),
});

export function useAirframe(hex = "") {
  return useQuery({
    queryKey: ["airframe", hex],
    queryFn: ({ signal }) => requestJsonOrNull(`${API}/aircraft/${hex}`, AirframeSchema, signal),
    select: (reply) => reply?.response.aircraft ?? null,
    enabled: /^[0-9a-f]{6}$/.test(hex),
    staleTime: ONE_HOUR_MS,
    retry: 1,
  });
}

type Route = v.InferOutput<typeof RouteSchema>["response"]["flightroute"];

/** Airlines reuse callsigns, so a stored route far from where the plane is now must be wrong. */
function isPlausible({ origin, destination }: Route, plane: Point): boolean {
  const from = { lat: origin.latitude, lon: origin.longitude };
  const to = { lat: destination.latitude, lon: destination.longitude };
  const viaPlane = distanceNm(from, plane) + distanceNm(plane, to);
  return viaPlane < distanceNm(from, to) * 1.3 + 150;
}

/** The route this plane's callsign usually flies. The live feed does not carry routes. */
export function useRoute(plane: Aircraft) {
  const { callsign = "" } = plane;
  return useQuery({
    queryKey: ["route", callsign],
    queryFn: ({ signal }) => requestJsonOrNull(`${API}/callsign/${callsign}`, RouteSchema, signal),
    select: (reply) => {
      const route = reply?.response.flightroute;
      return route && isPlausible(route, plane) ? route : null;
    },
    enabled: /^[A-Z0-9]{4,8}$/.test(callsign),
    staleTime: ONE_HOUR_MS,
    retry: 1,
  });
}
