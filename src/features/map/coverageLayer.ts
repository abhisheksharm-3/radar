/** Draws the edge of the area the feed was asked about, so an empty border is explained. */
import type { Map as MapLibreMap } from "maplibre-gl";
import type { Area } from "../../../shared/area.ts";
import { moveAlong } from "../../lib/geo.ts";
import { addFeatureSource, setFeatures } from "./geojsonLayer.ts";
import { PALETTE } from "./palette.ts";

const SOURCE = "coverage";

export function addCoverageLayer(map: MapLibreMap): void {
  addFeatureSource(map, SOURCE);
  map.addLayer({
    id: SOURCE,
    type: "line",
    source: SOURCE,
    paint: { "line-color": PALETTE.edge, "line-width": 1, "line-dasharray": [2, 4] },
  });
}

export function drawCoverage(map: MapLibreMap, area: Area): void {
  const coordinates = Array.from({ length: 121 }, (_, index) => {
    const { lat, lon } = moveAlong(area, index * 3, area.radius);
    return [lon, lat];
  });
  setFeatures(map, SOURCE, [
    { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates } },
  ]);
}
