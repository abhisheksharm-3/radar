/** Paints the plane symbols and the target brackets that the map draws. */
import type { Map as MapLibreMap } from "maplibre-gl";
import { PALETTE } from "./palette.ts";

const SIZE = 56;
const SILHOUETTE =
  "M12 1 13.4 3.4 13.6 8.6 23 14v2l-9.4-2.6-.5 5.6 3 2.4v1.3L12 21.7l-4.1 1V21.4l3-2.4-.5-5.6L1 16v-2l9.4-5.4.2-5.2Z";

export const PLANE_COLORS = {
  ground: PALETTE.edge,
  low: PALETTE.low,
  high: PALETTE.phosphor,
  alarm: PALETTE.alarm,
};

function paint(draw: (context: OffscreenCanvasRenderingContext2D) => void): ImageData | null {
  const context = new OffscreenCanvas(SIZE, SIZE).getContext("2d");
  if (!context) return null;
  draw(context);
  return context.getImageData(0, 0, SIZE, SIZE);
}

function drawPlane(context: OffscreenCanvasRenderingContext2D, color: string): void {
  const silhouette = new Path2D(SILHOUETTE);
  context.translate(4, 4);
  context.scale(2, 2);
  context.lineJoin = "round";
  context.lineWidth = 2;
  context.strokeStyle = PALETTE.void;
  context.stroke(silhouette);
  context.fillStyle = color;
  context.fill(silhouette);
}

function drawBrackets(context: OffscreenCanvasRenderingContext2D): void {
  context.strokeStyle = PALETTE.bright;
  context.lineWidth = 3;
  context.stroke(new Path2D("M2 16V2h14 M40 2h14v14 M54 40v14H40 M16 54H2V40"));
}

export function addPlaneIcons(map: MapLibreMap): void {
  const icons = {
    "plane-ground": paint((context) => drawPlane(context, PLANE_COLORS.ground)),
    "plane-low": paint((context) => drawPlane(context, PLANE_COLORS.low)),
    "plane-high": paint((context) => drawPlane(context, PLANE_COLORS.high)),
    "plane-alarm": paint((context) => drawPlane(context, PLANE_COLORS.alarm)),
    target: paint(drawBrackets),
  };
  for (const [name, image] of Object.entries(icons)) {
    if (image) map.addImage(name, image, { pixelRatio: 2 });
  }
}
