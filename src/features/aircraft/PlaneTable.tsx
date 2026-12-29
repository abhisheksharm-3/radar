/** Every plane in range as a sortable table. */
import { useState } from "react";
import type { Aircraft } from "../../../shared/aircraft.ts";
import { formatNumber } from "../../lib/format.ts";
import type { NearbyPlane } from "./PlaneStrip.tsx";
import { emergencyOf, planeName } from "./plane.ts";

type Cell = string | number | undefined;

interface Column {
  name: string;
  read: (entry: NearbyPlane) => Cell;
  isNumber?: boolean;
  /** What to print when it differs from the value used for sorting. */
  print?: (plane: Aircraft) => string | undefined;
  /** Columns a phone has no room for. */
  className?: string;
}

const COLUMNS: Column[] = [
  { name: "Plane", read: ({ plane }) => planeName(plane) },
  { name: "Type", read: ({ plane }) => plane.type },
  {
    name: "Registration",
    read: ({ plane }) => plane.registration,
    className: "max-lg:hidden",
  },
  { name: "Hex", read: ({ plane }) => plane.hex.toUpperCase(), className: "max-lg:hidden" },
  {
    name: "Altitude, ft",
    read: ({ plane }) => (plane.altitude === "ground" ? 0 : plane.altitude),
    print: ({ altitude }) => (altitude === "ground" ? "ground" : undefined),
    isNumber: true,
  },
  {
    name: "Speed, kt",
    read: ({ plane }) => plane.speed,
    isNumber: true,
    className: "max-sm:hidden",
  },
  {
    name: "Track, °",
    read: ({ plane }) => plane.track,
    isNumber: true,
    className: "max-md:hidden",
  },
  { name: "Squawk", read: ({ plane }) => plane.squawk, className: "max-md:hidden" },
  { name: "Distance, nm", read: ({ distance }) => distance, isNumber: true },
];

const formatCell = (value: Cell) =>
  typeof value === "number" ? formatNumber(value) : (value ?? "");

/** Planes without a value go last in both directions. */
function compare(a: Cell, b: Cell, isDescending: boolean): number {
  if (a === undefined || b === undefined) return Number(a === undefined) - Number(b === undefined);
  const order =
    typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b));
  return isDescending ? -order : order;
}

interface PlaneTableProps {
  planes: NearbyPlane[];
  onSelect: (plane: Aircraft) => void;
}

export function PlaneTable({ planes, onSelect }: PlaneTableProps) {
  const [sort, setSort] = useState({ name: "Distance, nm", isDescending: false });
  const sortColumn = COLUMNS.find(({ name }) => name === sort.name);
  const sorted = sortColumn
    ? planes.toSorted((a, b) => compare(sortColumn.read(a), sortColumn.read(b), sort.isDescending))
    : planes;

  const sortBy = (name: string) =>
    setSort({ name, isDescending: sort.name === name && !sort.isDescending });
  const directionOf = (name: string) => {
    if (sort.name !== name) return "none";
    return sort.isDescending ? "descending" : "ascending";
  };

  return (
    <table className="w-full border-separate border-spacing-0 text-sm">
      <thead>
        <tr>
          {COLUMNS.map(({ name, isNumber, className = "" }) => (
            <th
              key={name}
              scope="col"
              aria-sort={directionOf(name)}
              className={`sticky top-0 border-b bg-panel p-0 ${className}`}
            >
              <button
                type="button"
                className={`label flex min-h-11 w-full items-center gap-1 px-3 hover:text-phosphor focus-visible:-outline-offset-2 ${isNumber ? "justify-end" : ""}`}
                onClick={() => sortBy(name)}
              >
                {name}
                <span aria-hidden="true" className="w-2 text-phosphor">
                  {sort.name === name && (sort.isDescending ? "↓" : "↑")}
                </span>
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.map((entry) => (
          <tr key={entry.plane.hex} className="group hover:bg-raised">
            {COLUMNS.map(({ name, read, print, isNumber, className = "" }, index) => (
              <td
                key={name}
                className={`border-b border-raised px-3 tabular-nums ${isNumber ? "text-right" : ""} ${className}`}
              >
                {index === 0 ? (
                  <button
                    type="button"
                    className={`min-h-9 font-semibold underline decoration-edge underline-offset-4 hover:text-phosphor ${emergencyOf(entry.plane) ? "text-alarm" : "text-bright"}`}
                    onClick={() => onSelect(entry.plane)}
                  >
                    {read(entry)}
                  </button>
                ) : (
                  (print?.(entry.plane) ?? formatCell(read(entry)))
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
