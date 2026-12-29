/** Chooses the sky to watch: a known place or the visitor's own position. */
import { useState } from "react";
import { formatPoint } from "../../lib/format.ts";
import { PLACES, placeNear } from "./places.ts";
import { useView } from "./ViewContext.tsx";

const PLACE_ZOOM = 8;
const LOCATE_LABELS = { idle: "Near me", busy: "Locating", refused: "No location" };

export function PlacePicker() {
  const { view, goTo, select } = useView();
  const [locating, setLocating] = useState<keyof typeof LOCATE_LABELS>("idle");
  const current = placeNear(view);

  const jump = (name: string) => {
    const place = PLACES.find((candidate) => candidate.name === name);
    if (!place) return;
    select(null);
    goTo(place, PLACE_ZOOM);
  };

  const locate = () => {
    setLocating("busy");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating("idle");
        select(null);
        goTo({ lat: coords.latitude, lon: coords.longitude }, PLACE_ZOOM);
      },
      () => setLocating("refused"),
      { timeout: 10_000 },
    );
  };

  return (
    <div className="flex gap-2">
      <select
        aria-label="Place to watch"
        className="control picker min-w-0"
        value={current?.name ?? ""}
        onChange={(event) => jump(event.target.value)}
      >
        {!current && <option value="">{formatPoint(view)}</option>}
        {PLACES.map((place) => (
          <option key={place.name}>{place.name}</option>
        ))}
      </select>
      <button type="button" className="control" onClick={locate} disabled={locating === "busy"}>
        <span aria-live="polite">{LOCATE_LABELS[locating]}</span>
      </button>
    </div>
  );
}
