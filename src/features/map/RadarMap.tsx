/** The live map. It owns one MapLibre map and keeps it in step with React. */
import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MapLibreMap } from "maplibre-gl";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Aircraft, Snapshot } from "../../../shared/aircraft.ts";
import { useFeed } from "../aircraft/FeedContext.tsx";
import { useAirports } from "../airports/airportData.ts";
import { tilesIn } from "../airports/airportFiles.ts";
import { useView, type View } from "../view/ViewContext.tsx";
import { AIRPORT_LAYERS, drawAirports, LOWEST_AIRPORT_ZOOM } from "./airportLayer.ts";
import { drawCoverage } from "./coverageLayer.ts";
import { createMap } from "./createMap.ts";
import { drawPlanes, Trails } from "./planeLayer.ts";
import { removeRain, showRain, useRainTiles } from "./rainLayer.ts";

const SAME_PLACE_DEGREES = 0.0005;
const SAME_ZOOM = 0.01;

function visibleAirportTiles(map: MapLibreMap): string[] {
  if (map.getZoom() < LOWEST_AIRPORT_ZOOM) return [];
  const bounds = map.getBounds();
  return tilesIn(bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth());
}

function isShowing(map: MapLibreMap, view: View): boolean {
  const center = map.getCenter();
  return (
    Math.abs(center.lat - view.lat) < SAME_PLACE_DEGREES &&
    Math.abs(center.lng - view.lon) < SAME_PLACE_DEGREES &&
    Math.abs(map.getZoom() - view.zoom) < SAME_ZOOM
  );
}

interface RadarMapProps {
  /** The planes to draw: the whole feed after filters. */
  planes: Aircraft[];
  isRainOn: boolean;
  onDrag: () => void;
  onPickPlane: (hex: string) => void;
}

export default function RadarMap(props: RadarMapProps) {
  const { planes, isRainOn, onDrag, onPickPlane } = props;
  const { view, setView, selection, select } = useView();
  const { snapshot, area } = useFeed();
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [trails] = useState(() => new Trails());
  const [tiles, setTiles] = useState<string[]>([]);
  const airports = useAirports(tiles);
  const { data: rainTiles } = useRainTiles(isRainOn);
  const selectedHex = selection?.kind === "plane" ? selection.hex : undefined;

  const start = useEffectEvent((element: HTMLElement) =>
    createMap(element, view, {
      onReady: setMap,
      onSettle: (settled) => handleSettle(settled),
      onDrag: () => handleDrag(),
      onPickPlane: (hex) => handlePickPlane(hex),
      onPickAirport: (ident) => handlePickAirport(ident),
    }),
  );
  const handleSettle = useEffectEvent((settled: View) => {
    setView(settled);
    if (map) setTiles(visibleAirportTiles(map));
  });
  const handleDrag = useEffectEvent(onDrag);
  const handlePickPlane = useEffectEvent(onPickPlane);
  const handlePickAirport = useEffectEvent((ident: string) => {
    const airport = airports.find(([candidate]) => candidate === ident);
    if (airport) select({ kind: "airport", airport });
  });

  useEffect(() => {
    if (!container.current) return;
    try {
      const created = start(container.current);
      return () => {
        setMap(null);
        created.remove();
      };
    } catch (error) {
      console.error("The map could not start:", error);
      setHasFailed(true);
    }
  }, []);

  useEffect(() => {
    if (map) setTiles(visibleAirportTiles(map));
  }, [map]);

  useEffect(() => {
    if (!map || isShowing(map, view)) return;
    map.easeTo({ center: [view.lon, view.lat], zoom: view.zoom, duration: 900 });
  }, [map, view]);

  useEffect(() => {
    if (map) drawCoverage(map, area);
  }, [map, area]);

  useEffect(() => {
    if (map) drawAirports(map, airports);
  }, [map, airports]);

  useEffect(() => {
    if (snapshot) trails.record(snapshot);
  }, [snapshot, trails]);

  useEffect(() => {
    if (!map || !snapshot) return;
    const shown: Snapshot = { ...snapshot, aircraft: planes };
    const draw = () => drawPlanes(map, { snapshot: shown, selectedHex, trails }, Date.now());
    draw();
    const timer = setInterval(draw, 1_000);
    return () => clearInterval(timer);
  }, [map, snapshot, planes, selectedHex, trails]);

  useEffect(() => {
    if (!map) return;
    if (isRainOn && rainTiles) showRain(map, rainTiles, AIRPORT_LAYERS[0] ?? "");
    else removeRain(map);
  }, [map, isRainOn, rainTiles]);

  if (hasFailed) {
    return (
      <p className="p-6 text-amber">
        This browser cannot draw the map, because WebGL 2 is off or missing. The list and the Data
        page still work.
      </p>
    );
  }
  return <section ref={container} aria-label="Map of live planes" className="size-full" />;
}
