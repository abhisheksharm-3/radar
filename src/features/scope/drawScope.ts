/** Paints one frame of the radar scope: rings, sweep and blips. */

export interface Blip {
  name: string;
  /** Compass direction from the centre, in degrees. */
  direction: number;
  /** Distance from the centre as a share of the scope's radius, 0 to 1. */
  reach: number;
  track: number | undefined;
  color: string;
  isLabelled: boolean;
}

export interface ScopeColors {
  line: string;
  edge: string;
  text: string;
  phosphor: string;
}

const RINGS = [0.25, 0.5, 0.75, 1];
const FAINTEST = 0.3;
const LABEL_WIDTH = 64;
const LABEL_HEIGHT = 18;
const TURN = Math.PI * 2;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

type Context = CanvasRenderingContext2D;

function drawGrid(context: Context, radius: number, rangeNm: number, colors: ScopeColors): void {
  context.lineWidth = 1;
  context.strokeStyle = colors.line;
  context.fillStyle = colors.edge;
  for (const ring of RINGS) {
    context.beginPath();
    context.arc(0, 0, radius * ring, 0, TURN);
    context.stroke();
    if (ring < 1) context.fillText(`${rangeNm * ring}`, 4, -radius * ring - 4);
  }
  context.beginPath();
  context.moveTo(-radius, 0);
  context.lineTo(radius, 0);
  context.moveTo(0, -radius);
  context.lineTo(0, radius);
  context.stroke();
  for (let degrees = 0; degrees < 360; degrees += 10) {
    const length = degrees % 30 === 0 ? 10 : 5;
    context.save();
    context.rotate(toRadians(degrees));
    context.beginPath();
    context.moveTo(0, -radius);
    context.lineTo(0, -radius + length);
    context.stroke();
    context.restore();
  }
}

function drawSweep(context: Context, radius: number, sweep: number, colors: ScopeColors): void {
  const glow = context.createConicGradient(toRadians(sweep - 90), 0, 0);
  glow.addColorStop(0, "transparent");
  glow.addColorStop(0.8, "transparent");
  glow.addColorStop(1, colors.phosphor);
  context.save();
  context.globalAlpha = 0.28;
  context.fillStyle = glow;
  context.beginPath();
  context.arc(0, 0, radius, 0, TURN);
  context.fill();
  context.restore();
}

/** Blips glow as the beam passes and fade until it returns, as on a phosphor tube. */
function glowOf(direction: number, sweep: number | null): number {
  if (sweep === null) return 1;
  const sinceBeam = ((sweep - direction + 720) % 360) / 360;
  return FAINTEST + (1 - FAINTEST) * (1 - sinceBeam) ** 2;
}

interface Spot {
  x: number;
  y: number;
}

function spotOf({ direction, reach }: Blip, radius: number): Spot {
  const angle = toRadians(direction);
  return { x: Math.sin(angle) * reach * radius, y: -Math.cos(angle) * reach * radius };
}

function drawBlip(context: Context, blip: Blip, { x, y }: Spot, glow: number): void {
  context.globalAlpha = glow;
  context.fillStyle = blip.color;
  context.strokeStyle = blip.color;
  context.fillRect(x - 2.5, y - 2.5, 5, 5);
  if (blip.track !== undefined) {
    const track = toRadians(blip.track);
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + Math.sin(track) * 14, y - Math.cos(track) * 14);
    context.stroke();
  }
  context.globalAlpha = 1;
}

/** Labels the nearest planes first and skips any label that would cover an earlier one. */
function drawLabels(context: Context, radius: number, frame: ScopeFrame): void {
  const taken: Spot[] = [];
  context.fillStyle = frame.colors.text;
  for (const blip of frame.blips) {
    if (!blip.isLabelled) continue;
    const spot = spotOf(blip, radius);
    const isCrowded = taken.some(
      ({ x, y }) => Math.abs(x - spot.x) < LABEL_WIDTH && Math.abs(y - spot.y) < LABEL_HEIGHT,
    );
    if (isCrowded) continue;
    taken.push(spot);
    const isNearRightEdge = spot.x > radius * 0.6;
    context.globalAlpha = glowOf(blip.direction, frame.sweep);
    context.textAlign = isNearRightEdge ? "right" : "left";
    context.fillText(blip.name, spot.x + (isNearRightEdge ? -8 : 8), spot.y - 6);
  }
  context.textAlign = "left";
  context.globalAlpha = 1;
}

export interface ScopeFrame {
  size: number;
  rangeNm: number;
  blips: Blip[];
  /** Direction of the beam in degrees, or null to hold still with every blip lit. */
  sweep: number | null;
  colors: ScopeColors;
}

export function drawScope(context: Context, frame: ScopeFrame): void {
  const { size, rangeNm, blips, sweep, colors } = frame;
  const radius = size / 2 - 1;
  context.clearRect(0, 0, size, size);
  context.save();
  context.translate(size / 2, size / 2);
  context.font = '11px "Departure Mono", monospace';
  drawGrid(context, radius, rangeNm, colors);
  if (sweep !== null) drawSweep(context, radius, sweep, colors);
  for (const blip of blips) {
    drawBlip(context, blip, spotOf(blip, radius), glowOf(blip.direction, sweep));
  }
  drawLabels(context, radius, frame);
  context.restore();
}
