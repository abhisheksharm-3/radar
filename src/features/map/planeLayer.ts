/** Draws planes, their callsigns, the picked plane's brackets and the path it has flown. */
import type { Feature } from "geojson";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { Snapshot } from "../../../shared/aircraft.ts";
import { altitudeBand, emergencyOf, estimatePosition, planeName } from "../aircraft/plane.ts";
import { addFeatureSource, setFeatures } from "./geojsonLayer.ts";
import { PALETTE } from "./palette.ts";
import { addPlaneIcons } from "./planeIcons.ts";

export const PLANE_LAYER = "planes";
const TRAIL = "trail";
const TARGET = "target";

export function addPlaneLayers(map: MapLibreMap): void {
  addPlaneIcons(map);
  for (const source of [TRAIL, TARGET, PLANE_LAYER]) addFeatureSource(map, source);
  map.addLayer({
    id: TRAIL,
    type: "line",
    source: TRAIL,
    paint: { "line-color": PALETTE.bright, "line-width": 1.5, "line-opacity": 0.7 },
  });
  map.addLayer({
    id: TARGET,
    type: "symbol",
    source: TARGET,
    layout: { "icon-image": TARGET, "icon-allow-overlap": true, "icon-size": 1.3 },
  });
  map.addLayer({
    id: PLANE_LAYER,
    type: "symbol",
    source: PLANE_LAYER,
    layout: {
      "icon-image": ["get", "icon"],
      "icon-rotate": ["get", "track"],
      "icon-rotation-alignment": "map",
      "icon-allow-overlap": true,
      "icon-ignore-placement": true,
      "icon-size": ["interpolate", ["linear"], ["zoom"], 5, 0.5, 9, 0.85],
      "text-field": ["get", "name"],
      "text-font": ["Noto Sans Regular"],
      "text-size": 11,
      "text-anchor": "top",
      "text-offset": [0, 1.2],
      "text-optional": true,
    },
    paint: {
      "text-color": PALETTE.text,
      "text-halo-color": PALETTE.void,
      "text-halo-width": 1.5,
    },
  });
}

/** Positions already seen for each plane, oldest first. Planes that leave the feed are dropped. */
export class Trails {
  readonly #paths = new Map<string, [number, number][]>();

  record({ aircraft }: Snapshot): void {
    const present = new Set(aircraft.map(({ hex }) => hex));
    for (const hex of this.#paths.keys()) if (!present.has(hex)) this.#paths.delete(hex);
    for (const { hex, lat, lon } of aircraft) {
      const path = this.#paths.get(hex) ?? [];
      const last = path.at(-1);
      if (last?.[0] !== lon || last[1] !== lat) path.push([lon, lat]);
      this.#paths.set(hex, path.slice(-240));
    }
  }

  of(hex: string): [number, number][] {
    return this.#paths.get(hex) ?? [];
  }
}

export interface PlaneScene {
  snapshot: Snapshot;
  selectedHex: string | undefined;
  trails: Trails;
}

export function drawPlanes(map: MapLibreMap, scene: PlaneScene, now: number): void {
  const { snapshot, selectedHex, trails } = scene;
  const planes = snapshot.aircraft.map((plane): Feature => {
    const { lat, lon } = estimatePosition(plane, snapshot.fetchedAt, now);
    return {
      type: "Feature",
      properties: {
        hex: plane.hex,
        name: planeName(plane),
        icon: `plane-${emergencyOf(plane) ? "alarm" : altitudeBand(plane)}`,
        track: plane.track ?? plane.trueHeading ?? 0,
      },
      geometry: { type: "Point", coordinates: [lon, lat] },
    };
  });
  setFeatures(map, PLANE_LAYER, planes);

  const target = planes.find(({ properties }) => properties?.hex === selectedHex);
  setFeatures(map, TARGET, target ? [target] : []);

  const path = selectedHex ? trails.of(selectedHex) : [];
  const tip = target?.geometry.type === "Point" ? [target.geometry.coordinates] : [];
  const coordinates = [...path, ...tip];
  setFeatures(
    map,
    TRAIL,
    coordinates.length > 1
      ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates } }]
      : [],
  );
}
