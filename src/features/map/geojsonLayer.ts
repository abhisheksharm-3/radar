/** Creates and refills the GeoJSON sources that radar draws over the base map. */
import type { Feature, FeatureCollection } from "geojson";
import { GeoJSONSource, type Map as MapLibreMap } from "maplibre-gl";

const collect = (features: Feature[]): FeatureCollection => ({
  type: "FeatureCollection",
  features,
});

export function addFeatureSource(map: MapLibreMap, id: string): void {
  map.addSource(id, { type: "geojson", data: collect([]) });
}

export function setFeatures(map: MapLibreMap, id: string, features: Feature[]): void {
  const source = map.getSource(id);
  if (source instanceof GeoJSONSource) source.setData(collect(features));
}
