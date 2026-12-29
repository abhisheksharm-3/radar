/** Starts a MapLibre map with radar's layers and reports what the visitor does on it. */
import { AttributionControl, Map as MapLibreMap, setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { distanceNm } from "../../lib/geo.ts";
import type { View } from "../view/ViewContext.tsx";
import { AIRPORT_LAYERS, addAirportLayers } from "./airportLayer.ts";
import { BASEMAP } from "./basemap.ts";
import { addCoverageLayer } from "./coverageLayer.ts";
import { addPlaneLayers, PLANE_LAYER } from "./planeLayer.ts";

setWorkerUrl(workerUrl);

const SETTLE_MS = 400;
const TOUCH_SLACK_PX = 10;
const FEED_CREDIT =
  '<a href="https://adsb.fi/">adsb.fi</a> <a href="https://adsb.lol/">adsb.lol</a>';

export interface MapEvents {
  onReady: (map: MapLibreMap) => void;
  onSettle: (view: View) => void;
  onDrag: () => void;
  onPickPlane: (hex: string) => void;
  onPickAirport: (ident: string) => void;
}

function readView(map: MapLibreMap): View {
  const center = map.getCenter().wrap();
  const point = { lat: center.lat, lon: center.lng };
  const corners = [map.getBounds().getNorthEast(), map.getBounds().getSouthWest()];
  const reachNm = Math.max(
    ...corners.map((corner) => distanceNm(point, { lat: corner.lat, lon: corner.lng })),
  );
  return { ...point, zoom: map.getZoom(), reachNm };
}

/** Reports the view only once the map has rested, so a long drag costs no requests. */
function watchView(map: MapLibreMap, onSettle: (view: View) => void): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  map.on("movestart", () => clearTimeout(timer));
  map.on("moveend", () => {
    clearTimeout(timer);
    timer = setTimeout(() => onSettle(readView(map)), SETTLE_MS);
  });
  map.on("remove", () => clearTimeout(timer));
}

function watchClicks(map: MapLibreMap, events: MapEvents): void {
  const layers = [PLANE_LAYER, ...AIRPORT_LAYERS];
  map.on("click", ({ point: { x, y } }) => {
    const box: [[number, number], [number, number]] = [
      [x - TOUCH_SLACK_PX, y - TOUCH_SLACK_PX],
      [x + TOUCH_SLACK_PX, y + TOUCH_SLACK_PX],
    ];
    const found = map.queryRenderedFeatures(box, { layers });
    const { hex, ident } =
      (found.find(({ layer }) => layer.id === PLANE_LAYER) ?? found[0])?.properties ?? {};
    if (typeof hex === "string") events.onPickPlane(hex);
    else if (typeof ident === "string") events.onPickAirport(ident);
  });
  for (const layer of layers) {
    map.on("mouseenter", layer, () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", layer, () => {
      map.getCanvas().style.cursor = "";
    });
  }
}

export function createMap(container: HTMLElement, view: View, events: MapEvents): MapLibreMap {
  const map = new MapLibreMap({
    container,
    style: BASEMAP,
    center: [view.lon, view.lat],
    zoom: view.zoom,
    minZoom: 5,
    maxZoom: 14,
    attributionControl: false,
    dragRotate: false,
    pitchWithRotate: false,
    renderWorldCopies: false,
  });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new AttributionControl({ compact: true, customAttribution: FEED_CREDIT }));
  watchView(map, events.onSettle);
  watchClicks(map, events);
  map.on("dragstart", events.onDrag);
  map.on("error", ({ error }) => console.warn("Map:", error.message));
  map.once("style.load", () => {
    addCoverageLayer(map);
    addAirportLayers(map);
    addPlaneLayers(map);
    events.onReady(map);
    events.onSettle(readView(map));
  });
  return map;
}
