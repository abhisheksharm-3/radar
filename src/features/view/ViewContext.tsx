/** Where the visitor is looking and what they picked, shared by every page. */
import { createContext, type ReactNode, use, useEffect, useState } from "react";
import * as v from "valibot";
import type { Point } from "../../lib/geo.ts";
import type { AirportRow } from "../airports/airportFiles.ts";
import { HOME_PLACE } from "./places.ts";

const STORAGE_KEY = "radar:view";

const ViewSchema = v.object({
  lat: v.pipe(v.number(), v.minValue(-90), v.maxValue(90)),
  lon: v.pipe(v.number(), v.minValue(-180), v.maxValue(180)),
  zoom: v.pipe(v.number(), v.minValue(4), v.maxValue(16)),
  reachNm: v.pipe(v.number(), v.minValue(0)),
});

/** The settled map view. reachNm is the distance from its centre to its farthest corner. */
export type View = v.InferOutput<typeof ViewSchema>;

export type Selection =
  { kind: "plane"; hex: string } | { kind: "airport"; airport: AirportRow } | null;

interface ViewState {
  view: View;
  setView: (view: View) => void;
  goTo: (point: Point, zoom?: number) => void;
  selection: Selection;
  select: (selection: Selection) => void;
}

const ViewContext = createContext<ViewState | null>(null);

function readStoredView(): View {
  try {
    return v.parse(ViewSchema, JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"));
  } catch {
    return { lat: HOME_PLACE.lat, lon: HOME_PLACE.lon, zoom: 8, reachNm: 50 };
  }
}

function storeView(view: View): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(view));
  } catch (error) {
    console.warn("This browser will not remember the last view:", error);
  }
}

export function ViewProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState(readStoredView);
  const [selection, select] = useState<Selection>(null);
  useEffect(() => storeView(view), [view]);

  const goTo = (point: Point, zoom?: number) =>
    setView((current) => ({
      ...current,
      lat: point.lat,
      lon: point.lon,
      zoom: zoom ?? current.zoom,
    }));

  return <ViewContext value={{ view, setView, goTo, selection, select }}>{children}</ViewContext>;
}

export function useView(): ViewState {
  const state = use(ViewContext);
  if (!state) throw new Error("useView needs a ViewProvider above it");
  return state;
}
