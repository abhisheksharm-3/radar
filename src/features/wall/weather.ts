/** Current weather at a point, from Open-Meteo. */
import { useQuery } from "@tanstack/react-query";
import * as v from "valibot";
import type { Point } from "../../lib/geo.ts";
import { requestJson } from "../../lib/request.ts";

const TEN_MINUTES_MS = 600_000;
const FIELDS = "temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code";

const WeatherSchema = v.object({
  current: v.object({
    temperature_2m: v.number(),
    relative_humidity_2m: v.number(),
    wind_speed_10m: v.number(),
    wind_direction_10m: v.number(),
    weather_code: v.number(),
  }),
});

/** The last WMO weather code in each group, with the group's name. */
const SKIES: [number, string][] = [
  [0, "Clear"],
  [2, "Some cloud"],
  [3, "Overcast"],
  [48, "Fog"],
  [57, "Drizzle"],
  [67, "Rain"],
  [77, "Snow"],
  [82, "Showers"],
  [86, "Snow showers"],
  [99, "Thunderstorm"],
];

export const describeSky = (code: number) =>
  SKIES.find(([last]) => code <= last)?.[1] ?? "Unknown sky";

export function useWeather({ lat, lon }: Point) {
  const place = `latitude=${lat.toFixed(1)}&longitude=${lon.toFixed(1)}`;
  return useQuery({
    queryKey: ["weather", place],
    queryFn: ({ signal }) =>
      requestJson(
        `https://api.open-meteo.com/v1/forecast?${place}&current=${FIELDS}&wind_speed_unit=kn`,
        WeatherSchema,
        signal,
      ),
    select: ({ current }) => current,
    refetchInterval: TEN_MINUTES_MS,
    staleTime: TEN_MINUTES_MS,
  });
}
