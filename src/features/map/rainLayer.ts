/** The rain radar layer, from RainViewer's newest image. */
import { useQuery } from "@tanstack/react-query";
import type { Map as MapLibreMap } from "maplibre-gl";
import * as v from "valibot";
import { requestJson } from "../../lib/request.ts";

const LAYER = "rain";
const TEN_MINUTES_MS = 600_000;
const DEEPEST_ZOOM = 7;

const RainSchema = v.object({
  host: v.literal("https://tilecache.rainviewer.com"),
  radar: v.object({
    past: v.array(v.object({ path: v.pipe(v.string(), v.regex(/^\/v2\/radar\/\w+$/)) })),
  }),
});

/** The tile address of the newest rain image, or undefined while off, loading or failed. */
export function useRainTiles(isOn: boolean) {
  return useQuery({
    queryKey: ["rain"],
    queryFn: ({ signal }) =>
      requestJson("https://api.rainviewer.com/public/weather-maps.json", RainSchema, signal),
    select: ({ host, radar }) => {
      const newest = radar.past.at(-1);
      return newest && `${host}${newest.path}/256/{z}/{x}/{y}/2/1_1.png`;
    },
    enabled: isOn,
    refetchInterval: TEN_MINUTES_MS,
    staleTime: TEN_MINUTES_MS,
  });
}

export function removeRain(map: MapLibreMap): void {
  if (map.getLayer(LAYER)) map.removeLayer(LAYER);
  if (map.getSource(LAYER)) map.removeSource(LAYER);
}

export function showRain(map: MapLibreMap, tiles: string, beneath: string): void {
  removeRain(map);
  map.addSource(LAYER, {
    type: "raster",
    tiles: [tiles],
    tileSize: 256,
    maxzoom: DEEPEST_ZOOM,
    attribution: '<a href="https://www.rainviewer.com/">RainViewer</a>',
  });
  map.addLayer(
    { id: LAYER, type: "raster", source: LAYER, paint: { "raster-opacity": 0.55 } },
    beneath,
  );
}
