/** Draws airports as squares. Smaller ones appear as the map zooms in. */
import type { Map as MapLibreMap } from "maplibre-gl";
import type { AirportRow } from "../airports/airportFiles.ts";
import { addFeatureSource, setFeatures } from "./geojsonLayer.ts";
import { PALETTE } from "./palette.ts";

const SOURCE = "airports";
export const AIRPORT_LAYERS = ["airports-large", "airports-medium", "airports-small"];
const FIRST_ZOOM = { large: 5, medium: 7, small: 9 };

export const LOWEST_AIRPORT_ZOOM = FIRST_ZOOM.large;

function addSquareIcon(map: MapLibreMap): void {
  const size = 18;
  const canvas = new OffscreenCanvas(size, size);
  const context = canvas.getContext("2d");
  if (!context) return;
  context.fillStyle = PALETTE.void;
  context.fillRect(2, 2, 14, 14);
  context.strokeStyle = PALETTE.dim;
  context.lineWidth = 2;
  context.strokeRect(3, 3, 12, 12);
  map.addImage("airport", context.getImageData(0, 0, size, size), { pixelRatio: 2 });
}

export function addAirportLayers(map: MapLibreMap): void {
  addSquareIcon(map);
  addFeatureSource(map, SOURCE);
  for (const [size, minzoom] of Object.entries(FIRST_ZOOM)) {
    map.addLayer({
      id: `airports-${size}`,
      type: "symbol",
      source: SOURCE,
      minzoom,
      filter: ["==", ["get", "size"], size],
      layout: {
        "icon-image": "airport",
        "icon-allow-overlap": true,
        "text-field": ["get", "code"],
        "text-font": ["Noto Sans Regular"],
        "text-size": 11,
        "text-anchor": "left",
        "text-offset": [0.8, 0],
        "text-optional": true,
      },
      paint: {
        "text-color": PALETTE.dim,
        "text-halo-color": PALETTE.void,
        "text-halo-width": 1.5,
      },
    });
  }
}

export function drawAirports(map: MapLibreMap, airports: AirportRow[]): void {
  setFeatures(
    map,
    SOURCE,
    airports.map(([ident, iata, , lat, lon, size]) => ({
      type: "Feature",
      properties: { ident, code: iata || ident, size },
      geometry: { type: "Point", coordinates: [lon, lat] },
    })),
  );
}
