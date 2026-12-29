/** A live radar scope of the planes around the chosen place, without a map. */
import { useEffect, useRef } from "react";
import type { Snapshot } from "../../../shared/aircraft.ts";
import { bearing, distanceNm, type Point } from "../../lib/geo.ts";
import { useMediaQuery } from "../../lib/hooks.ts";
import { useFeed } from "../aircraft/FeedContext.tsx";
import { altitudeBand, emergencyOf, estimatePosition, planeName } from "../aircraft/plane.ts";
import { useView } from "../view/ViewContext.tsx";
import { type Blip, drawScope, type ScopeColors } from "./drawScope.ts";

export const SCOPE_RANGE_NM = 60;
const SWEEP_MS = 6_000;

function toBlips(snapshot: Snapshot, center: Point, now: number, colors: ThemeColors): Blip[] {
  return snapshot.aircraft
    .map((plane) => {
      const position = estimatePosition(plane, snapshot.fetchedAt, now);
      return { plane, position, distance: distanceNm(center, position) };
    })
    .filter(({ distance }) => distance <= SCOPE_RANGE_NM)
    .sort((a, b) => a.distance - b.distance)
    .map(({ plane, position, distance }) => ({
      name: planeName(plane),
      direction: bearing(center, position),
      reach: distance / SCOPE_RANGE_NM,
      track: plane.altitude === "ground" ? undefined : plane.track,
      color: emergencyOf(plane) ? colors.alarm : colors[altitudeBand(plane)],
      isLabelled: plane.altitude !== "ground",
    }));
}

interface ThemeColors extends ScopeColors {
  ground: string;
  low: string;
  high: string;
  alarm: string;
}

function readThemeColors(element: Element): ThemeColors {
  const style = getComputedStyle(element);
  const read = (name: string) => style.getPropertyValue(`--color-${name}`);
  return {
    line: read("line"),
    edge: read("dim"),
    text: read("text"),
    phosphor: read("phosphor"),
    ground: read("edge"),
    low: read("low"),
    high: read("phosphor"),
    alarm: read("alarm"),
  };
}

export function Scope() {
  const { view } = useView();
  const { snapshot } = useFeed();
  const canvas = useRef<HTMLCanvasElement>(null);
  const isStill = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { lat, lon } = view;

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const colors = readThemeColors(element);
    const center = { lat, lon };
    let blips: Blip[] = [];
    let blipsAt = 0;
    let frame = 0;

    const draw = () => {
      const now = Date.now();
      const size = element.clientWidth;
      const pixels = Math.round(size * devicePixelRatio);
      if (element.width !== pixels) {
        element.width = pixels;
        element.height = pixels;
      }
      if (snapshot && now - blipsAt > 1_000) {
        blips = toBlips(snapshot, center, now, colors);
        blipsAt = now;
      }
      const sweep = isStill ? null : ((now % SWEEP_MS) / SWEEP_MS) * 360;
      context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      drawScope(context, { size, rangeNm: SCOPE_RANGE_NM, blips, sweep, colors });
      if (!isStill) frame = requestAnimationFrame(draw);
    };
    draw();
    const timer = isStill ? setInterval(draw, 1_000) : undefined;
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, [snapshot, lat, lon, isStill]);

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={`Radar scope showing planes within ${SCOPE_RANGE_NM} nautical miles`}
      className="block aspect-square w-full"
    />
  );
}
