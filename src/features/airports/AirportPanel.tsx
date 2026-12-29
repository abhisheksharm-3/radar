/** The picked airport: runways, radio frequencies and beacons. */
import { PanelHeader, Readings, Section } from "../../components/Readout.tsx";
import { formatNumber } from "../../lib/format.ts";
import { useAirportDetail } from "./airportData.ts";
import type { AirportRow } from "./airportFiles.ts";

const LOWEST_VHF_KHZ = 30_000;

/** VOR beacons are tuned in MHz, older NDB beacons in kHz. */
function formatBeacon(khz: string): string {
  const value = Number(khz);
  return value >= LOWEST_VHF_KHZ ? `${(value / 1_000).toFixed(2)} MHz` : `${khz} kHz`;
}

function Rows({ rows }: { rows: { key: string; name: string; value: string }[] }) {
  return (
    <ul className="divide-y border-t">
      {rows.map(({ key, name, value }) => (
        <li key={key} className="flex justify-between gap-4 px-4 py-2">
          <span className="text-bright">{name}</span>
          <span className="shrink-0 tabular-nums">{value}</span>
        </li>
      ))}
    </ul>
  );
}

export function AirportPanel({ airport, onClose }: { airport: AirportRow; onClose: () => void }) {
  const [ident, iata, name, lat, lon] = airport;
  const { data: detail, isLoading, isError } = useAirportDetail(airport);
  const codes = [iata, ident].filter(Boolean).join(" / ");
  const town = [detail?.town, detail?.country].filter(Boolean).join(", ");

  return (
    <article>
      <PanelHeader title={codes} detail={name} onClose={onClose} />
      <Readings
        readings={[
          { label: "Town", value: town },
          { label: "Elevation", value: detail?.elevationFt, unit: "ft" },
          { label: "Latitude", value: lat.toFixed(4) },
          { label: "Longitude", value: lon.toFixed(4) },
        ]}
      />
      {isLoading && <p className="border-t p-4 text-dim">Loading runways and radio.</p>}
      {isError && <p className="border-t p-4 text-amber">Runways and radio did not load.</p>}
      {detail?.runways && (
        <Section title="Runways">
          <Rows
            rows={detail.runways.map((runway) => ({
              key: runway.name,
              name: runway.name,
              value: `${formatNumber(runway.lengthFt)} ft ${runway.surface ?? ""}`,
            }))}
          />
        </Section>
      )}
      {detail?.radio && (
        <Section title="Radio">
          <Rows
            rows={detail.radio.map(({ name: station, mhz }) => ({
              key: `${station} ${mhz}`,
              name: station,
              value: `${mhz} MHz`,
            }))}
          />
        </Section>
      )}
      {detail?.beacons && (
        <Section title="Beacons">
          <Rows
            rows={detail.beacons.map((beacon) => ({
              key: `${beacon.name} ${beacon.khz}`,
              name: `${beacon.name} ${beacon.type}`,
              value: formatBeacon(beacon.khz),
            }))}
          />
        </Section>
      )}
      {detail?.link && (
        <div className="border-t p-4">
          <a className="control w-full" href={detail.link} target="_blank" rel="noreferrer">
            Airport website
          </a>
        </div>
      )}
    </article>
  );
}
