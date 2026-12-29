/** A dark green base map drawn from OpenFreeMap's vector tiles. */
import type { LayerSpecification, StyleSpecification } from "maplibre-gl";
import { PALETTE } from "./palette.ts";

const SOURCE = "openfreemap";
const FONT = ["Noto Sans Regular"];

const roads: LayerSpecification = {
  id: "roads",
  type: "line",
  source: SOURCE,
  "source-layer": "transportation",
  minzoom: 7,
  filter: ["match", ["get", "class"], ["motorway", "trunk", "primary"], true, false],
  paint: {
    "line-color": PALETTE.road,
    "line-width": ["interpolate", ["linear"], ["zoom"], 7, 0.6, 12, 2.5],
  },
};

const runways: LayerSpecification = {
  id: "runways",
  type: "line",
  source: SOURCE,
  "source-layer": "aeroway",
  minzoom: 9,
  filter: ["match", ["get", "class"], ["runway", "taxiway"], true, false],
  paint: {
    "line-color": PALETTE.runway,
    "line-width": [
      "interpolate",
      ["exponential", 2],
      ["zoom"],
      9,
      ["match", ["get", "class"], "runway", 1.5, 0.2],
      15,
      ["match", ["get", "class"], "runway", 18, 3],
    ],
  },
};

const borders: LayerSpecification = {
  id: "borders",
  type: "line",
  source: SOURCE,
  "source-layer": "boundary",
  filter: ["all", ["<=", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]],
  paint: {
    "line-color": PALETTE.border,
    "line-width": ["match", ["get", "admin_level"], 2, 1.2, 0.5],
    "line-dasharray": [3, 2],
  },
};

const places: LayerSpecification = {
  id: "places",
  type: "symbol",
  source: SOURCE,
  "source-layer": "place",
  filter: [
    "any",
    ["==", ["get", "class"], "city"],
    ["all", ["==", ["get", "class"], "town"], [">=", ["zoom"], 9]],
  ],
  layout: {
    "text-field": ["coalesce", ["get", "name:en"], ["get", "name"]],
    "text-font": FONT,
    "text-size": ["match", ["get", "class"], "city", 13, 11],
    "text-transform": "uppercase",
    "text-letter-spacing": 0.12,
    "text-padding": 12,
    "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
  },
  paint: {
    "text-color": PALETTE.dim,
    "text-halo-color": PALETTE.void,
    "text-halo-width": 1.5,
    "text-opacity": 0.75,
  },
};

export const BASEMAP: StyleSpecification = {
  version: 8,
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: { [SOURCE]: { type: "vector", url: "https://tiles.openfreemap.org/planet" } },
  layers: [
    { id: "land", type: "background", paint: { "background-color": PALETTE.land } },
    {
      id: "built",
      type: "fill",
      source: SOURCE,
      "source-layer": "landuse",
      filter: ["==", ["get", "class"], "residential"],
      paint: { "fill-color": PALETTE.built },
    },
    {
      id: "water",
      type: "fill",
      source: SOURCE,
      "source-layer": "water",
      paint: { "fill-color": PALETTE.void },
    },
    roads,
    runways,
    borders,
    places,
  ],
};
