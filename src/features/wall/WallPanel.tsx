/** The panel of the hands-off display for a spare screen: clock, weather, nearest plane and local traffic. */
import type { Aircraft } from "../../../shared/aircraft.ts";
import { formatAge, formatNumber, formatPoint, utcTime } from "../../lib/format.ts";
import { useNow } from "../../lib/hooks.ts";
import { useFeed } from "../aircraft/FeedContext.tsx";
import { FeedNotice } from "../aircraft/FeedNotice.tsx";
import { isAirborne } from "../aircraft/nearbyPlanes.ts";
import { PlaneCard } from "../aircraft/PlaneCard.tsx";
import { PlaneList } from "../aircraft/PlaneList.tsx";
import { useFeedStatus } from "../aircraft/useFeedStatus.ts";
import { placeNear } from "../view/places.ts";
import { useView, type View } from "../view/ViewContext.tsx";
import { describeSky, useWeather } from "./weather.ts";

const LOCAL_TIME = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });
const LOCAL_DATE = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

function Clock() {
  const now = useNow();
  return (
    <div>
      <p className="font-display text-hero text-phosphor tabular-nums">{LOCAL_TIME.format(now)}</p>
      <p className="mt-2 flex justify-between gap-4">
        <span>{LOCAL_DATE.format(now)}</span>
        <span className="text-dim tabular-nums">{utcTime(now)} UTC</span>
      </p>
    </div>
  );
}

function Weather({ view }: { view: View }) {
  const { data: weather, isError } = useWeather(view);
  if (!weather) return <p className="text-dim">{isError ? "Weather did not load" : "Weather"}</p>;
  return (
    <p className="flex flex-wrap items-baseline justify-between gap-x-4">
      <span className="text-bright">
        {placeNear(view)?.name ?? formatPoint(view)}, {Math.round(weather.temperature_2m)} °C,{" "}
        {describeSky(weather.weather_code).toLowerCase()}
      </span>
      <span className="text-sm text-dim">
        Wind {Math.round(weather.wind_direction_10m)}° at {Math.round(weather.wind_speed_10m)} kt,
        humidity {weather.relative_humidity_2m}%,{" "}
        <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>
      </span>
    </p>
  );
}

function FeedLine() {
  const { snapshot } = useFeed();
  const { ageMs } = useFeedStatus();
  if (!snapshot || ageMs === undefined) return null;
  return (
    <p className="label flex justify-between border-t pt-3 text-dim">
      <span>{formatNumber(snapshot.aircraft.length)} planes in range</span>
      <span>
        {snapshot.source}, {formatAge(ageMs)} old
      </span>
    </p>
  );
}

export function WallPanel() {
  const { view, selection, select } = useView();
  const { snapshot } = useFeed();
  const airborne = (snapshot?.aircraft ?? []).filter(isAirborne);
  const pickedHex = selection?.kind === "plane" ? selection.hex : undefined;
  const togglePick = ({ hex }: Aircraft) =>
    select(hex === pickedHex ? null : { kind: "plane", hex });
  return (
    <aside
      aria-label="Wall display"
      className="flex max-h-[62dvh] min-h-0 flex-col gap-5 overflow-y-auto border-t p-5 md:max-h-none md:border-t-0 md:border-r md:p-6"
    >
      <Clock />
      <Weather view={view} />
      <FeedNotice />
      <PlaneCard from={view} hex={pickedHex} />
      <div className="border-t pb-6 md:min-h-40 md:grow md:basis-0 md:overflow-y-auto md:mask-b-from-[calc(100%-3rem)]">
        <PlaneList planes={airborne} from={view} selectedHex={pickedHex} onSelect={togglePick} />
      </div>
      <FeedLine />
    </aside>
  );
}
