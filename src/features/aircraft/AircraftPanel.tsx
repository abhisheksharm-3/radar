/** Everything known about the picked plane: route, photo, flight data and raw transponder data. */
import type { Aircraft } from "../../../shared/aircraft.ts";
import { PanelHeader, type Reading, Readings, Section } from "../../components/Readout.tsx";
import { formatAge, formatNumber } from "../../lib/format.ts";
import { useAirframe } from "./flightDetails.ts";
import { climbArrow, emergencyOf, formatAltitude, planeName } from "./plane.ts";
import { RouteLine } from "./RouteLine.tsx";

const rounded = (value: number | undefined) =>
  value === undefined ? undefined : formatNumber(value);

const degrees = (value: number | undefined) =>
  value === undefined ? undefined : `${formatNumber(value)}°`;

function flightReadings(plane: Aircraft): Reading[] {
  return [
    { label: "Altitude", value: `${formatAltitude(plane)} ${climbArrow(plane)}` },
    { label: "Ground speed", value: rounded(plane.speed), unit: "kt" },
    { label: "Climb rate", value: rounded(plane.verticalRate), unit: "ft/min" },
    { label: "Track", value: degrees(plane.track) },
    { label: "Squawk", value: plane.squawk },
    { label: "Mach", value: plane.mach?.toFixed(2) },
    { label: "Indicated speed", value: rounded(plane.indicatedSpeed), unit: "kt" },
    { label: "True airspeed", value: rounded(plane.trueSpeed), unit: "kt" },
  ];
}

function cockpitReadings(plane: Aircraft): Reading[] {
  return [
    { label: "Set altitude", value: rounded(plane.selectedAltitude), unit: "ft" },
    { label: "Set heading", value: degrees(plane.selectedHeading) },
    { label: "Pressure", value: plane.pressureSetting, unit: "hPa" },
    { label: "Autopilot", value: plane.autopilotModes?.join(", ") },
    { label: "Outside air", value: plane.outsideTemperature, unit: "°C" },
    { label: "Wind", value: rounded(plane.windSpeed), unit: "kt" },
    { label: "Wind from", value: degrees(plane.windDirection) },
    { label: "Roll", value: degrees(plane.roll) },
  ];
}

function signalReadings(plane: Aircraft): Reading[] {
  return [
    { label: "Hex code", value: plane.hex.toUpperCase() },
    { label: "Source", value: plane.source?.replaceAll("_", " ") },
    { label: "Signal", value: plane.signal, unit: "dB" },
    { label: "Messages", value: rounded(plane.messages) },
    { label: "GPS altitude", value: rounded(plane.gpsAltitude), unit: "ft" },
    { label: "True heading", value: degrees(plane.trueHeading) },
    { label: "Magnetic heading", value: degrees(plane.magneticHeading) },
    { label: "Position integrity", value: plane.positionIntegrity },
    { label: "Position accuracy", value: plane.positionAccuracy },
  ];
}

const hasAny = (readings: Reading[]) => readings.some(({ value }) => value !== undefined);

interface AircraftPanelProps {
  plane: Aircraft;
  /** Set once the plane has left the feed: how long ago it was last heard. */
  lostForMs: number | undefined;
  isFollowing: boolean;
  onFollow: (follow: boolean) => void;
  onClose: () => void;
}

export function AircraftPanel(props: AircraftPanelProps) {
  const { plane, lostForMs, isFollowing, onFollow, onClose } = props;
  const { data: airframe } = useAirframe(plane.hex);
  const alarm = emergencyOf(plane);
  const cockpit = cockpitReadings(plane);
  const model = airframe ? `${airframe.manufacturer} ${airframe.type}` : plane.model;

  return (
    <article>
      <PanelHeader
        title={planeName(plane)}
        detail={[plane.registration, plane.type].filter(Boolean).join(", ") || "Unregistered"}
        onClose={onClose}
      />
      {alarm && <p className="bg-alarm px-4 py-2 font-semibold text-void">{alarm}</p>}
      {lostForMs !== undefined && (
        <p className="border-b border-amber px-4 py-2 text-sm text-amber">
          Out of range. Last heard {formatAge(lostForMs)} ago.
        </p>
      )}
      <div className="space-y-4 p-4">
        <RouteLine plane={plane} />
        <button
          type="button"
          className="control w-full"
          aria-pressed={isFollowing}
          onClick={() => onFollow(!isFollowing)}
        >
          {isFollowing ? "Following" : "Follow on map"}
        </button>
      </div>
      <Readings readings={flightReadings(plane)} />
      <Section title="Aircraft">
        {airframe?.url_photo && (
          <figure className="px-4 pb-4">
            <img
              src={airframe.url_photo}
              alt={`${plane.registration ?? planeName(plane)} photographed on an earlier day`}
              className="aspect-video w-full border bg-raised object-cover"
            />
            <figcaption className="mt-1 text-sm text-dim">
              Photo from{" "}
              <a className="underline" href="https://airport-data.com" rel="noreferrer">
                airport-data.com
              </a>
            </figcaption>
          </figure>
        )}
        <dl className="space-y-1 px-4 pb-4">
          <dt className="sr-only">Model</dt>
          <dd className="text-bright">{model ?? "Model not known"}</dd>
          <dt className="sr-only">Operator</dt>
          <dd>{airframe?.registered_owner ?? plane.operator ?? "Owner not known"}</dd>
        </dl>
      </Section>
      {hasAny(cockpit) && (
        <Section title="Cockpit and air">
          <Readings readings={cockpit} />
        </Section>
      )}
      <Section title="Transponder">
        <Readings readings={signalReadings(plane)} />
      </Section>
    </article>
  );
}
