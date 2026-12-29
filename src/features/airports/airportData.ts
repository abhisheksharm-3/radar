/** Loads airports for the visible part of the map, and one airport's details when picked. */
import { useQueries, useQuery } from "@tanstack/react-query";
import { requestJson, requestJsonOrNull } from "../../lib/request.ts";
import {
  AirportDetailsSchema,
  type AirportRow,
  AirportRowsSchema,
  tileOf,
} from "./airportFiles.ts";

const NONE: AirportRow[] = [];

/** Ocean tiles have no file, which counts as having no airports. */
export function useAirports(tiles: string[]): AirportRow[] {
  return useQueries({
    queries: tiles.map((tile) => ({
      queryKey: ["airports", tile],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        requestJsonOrNull(`/airports/${tile}.json`, AirportRowsSchema, signal),
      staleTime: Number.POSITIVE_INFINITY,
      retry: 1,
    })),
    combine: (results) => results.flatMap(({ data }) => data ?? NONE),
  });
}

export function useAirportDetail([ident, , , lat, lon]: AirportRow) {
  const tile = tileOf(lat, lon);
  return useQuery({
    queryKey: ["airport-details", tile],
    queryFn: ({ signal }) =>
      requestJson(`/airports/${tile}.details.json`, AirportDetailsSchema, signal),
    select: (details) => details[ident],
    staleTime: Number.POSITIVE_INFINITY,
    retry: 1,
  });
}
