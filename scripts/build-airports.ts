/** Builds public/airports from the public-domain OurAirports files. Run with: npm run airports */
import { mkdir, rm, writeFile } from "node:fs/promises";
import {
  type AirportDetail,
  type AirportRow,
  tileOf,
} from "../src/features/airports/airportFiles.ts";

const SOURCE = "https://davidmegginson.github.io/ourairports-data";
const OUTPUT = new URL("../public/airports/", import.meta.url);
const SIZES: Record<string, AirportRow[5] | undefined> = {
  large_airport: "large",
  medium_airport: "medium",
  small_airport: "small",
  seaplane_base: "small",
};

type CsvRow = Record<string, string | undefined>;

function parseLine(line: string): string[] {
  const cells = line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g);
  return [...cells].map(([, cell = ""]) =>
    cell.startsWith('"') ? cell.slice(1, -1).replaceAll('""', '"') : cell,
  );
}

async function readCsv(name: string): Promise<CsvRow[]> {
  const response = await fetch(`${SOURCE}/${name}.csv`);
  if (!response.ok) throw new Error(`${name}.csv answered ${response.status}`);
  const [header = "", ...lines] = (await response.text()).trim().split(/\r?\n/);
  const columns = parseLine(header);
  return lines.map((line) => {
    const cells = parseLine(line);
    return Object.fromEntries(columns.map((column, index) => [column, cells[index]]));
  });
}

const groupBy = (rows: CsvRow[], column: string) => Map.groupBy(rows, (row) => row[column]);
const isWebLink = (link: string | undefined) => link !== undefined && /^https?:\/\//.test(link);
const nonEmpty = <T>(list: T[]) => (list.length > 0 ? list : undefined);

const [airports = [], runways = [], radio = [], navaids = []] = await Promise.all(
  ["airports", "runways", "airport-frequencies", "navaids"].map(readCsv),
);
const runwaysOf = groupBy(runways, "airport_ident");
const radioOf = groupBy(radio, "airport_ident");
const navaidsOf = groupBy(navaids, "associated_airport");

function toDetail(ident: string, airport: CsvRow): AirportDetail {
  const openRunways = (runwaysOf.get(ident) ?? []).filter(
    (row) => row.closed !== "1" && Number(row.length_ft) > 0,
  );
  return {
    town: airport.municipality || undefined,
    country: airport.iso_country || undefined,
    elevationFt: airport.elevation_ft ? Number(airport.elevation_ft) : undefined,
    link: [airport.home_link, airport.wikipedia_link].find(isWebLink),
    runways: nonEmpty(
      openRunways.map((row) => ({
        name: [row.le_ident, row.he_ident].filter(Boolean).join("/"),
        lengthFt: Number(row.length_ft),
        surface: row.surface || undefined,
      })),
    ),
    radio: nonEmpty(
      (radioOf.get(ident) ?? []).map((row) => ({
        name: row.description || row.type || "Radio",
        mhz: row.frequency_mhz ?? "",
      })),
    ),
    beacons: nonEmpty(
      (navaidsOf.get(ident) ?? []).map((row) => ({
        name: row.ident ?? "",
        type: row.type ?? "",
        khz: row.frequency_khz ?? "",
      })),
    ),
  };
}

const rowTiles = new Map<string, AirportRow[]>();
const detailTiles = new Map<string, Record<string, AirportDetail>>();
for (const airport of airports) {
  const size = SIZES[airport.type ?? ""];
  const { ident, name } = airport;
  if (!size || !ident || !name) continue;
  const lat = Number(Number(airport.latitude_deg).toFixed(4));
  const lon = Number(Number(airport.longitude_deg).toFixed(4));
  const tile = tileOf(lat, lon);
  const rows = rowTiles.get(tile) ?? [];
  rows.push([ident, airport.iata_code ?? "", name, lat, lon, size]);
  rowTiles.set(tile, rows);
  const details = detailTiles.get(tile) ?? {};
  details[ident] = toDetail(ident, airport);
  detailTiles.set(tile, details);
}

const total = [...rowTiles.values()].reduce((sum, rows) => sum + rows.length, 0);
if (total < 40_000) throw new Error(`Only ${total} airports found, so the old files were kept`);

await rm(OUTPUT, { recursive: true, force: true });
await mkdir(OUTPUT, { recursive: true });
await Promise.all([
  ...[...rowTiles].map(([tile, rows]) =>
    writeFile(new URL(`${tile}.json`, OUTPUT), JSON.stringify(rows)),
  ),
  ...[...detailTiles].map(([tile, details]) =>
    writeFile(new URL(`${tile}.details.json`, OUTPUT), JSON.stringify(details)),
  ),
]);
console.info(`Wrote ${total} airports in ${rowTiles.size} tiles`);
