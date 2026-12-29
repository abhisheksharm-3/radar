import type { ReactNode } from "react";

const SOURCES = [
  {
    name: "adsb.fi",
    href: "https://adsb.fi/",
    use: "Live positions, from volunteers' receivers",
  },
  {
    name: "adsb.lol",
    href: "https://adsb.lol/",
    use: "Live positions when adsb.fi is down, under the ODbL licence",
  },
  {
    name: "adsbdb",
    href: "https://www.adsbdb.com/",
    use: "Aircraft records and routes. Route data by David Taylor and Jim Mason",
  },
  { name: "airport-data.com", href: "https://airport-data.com/", use: "Aircraft photos" },
  { name: "OurAirports", href: "https://ourairports.com/", use: "Airports, runways and radio" },
  { name: "Open-Meteo", href: "https://open-meteo.com/", use: "Weather, under CC BY 4.0" },
  { name: "RainViewer", href: "https://www.rainviewer.com/", use: "Rain radar" },
  { name: "OpenFreeMap", href: "https://openfreemap.org/", use: "Map tiles" },
  { name: "OpenMapTiles", href: "https://openmaptiles.org/", use: "Map data format" },
  {
    name: "OpenStreetMap",
    href: "https://www.openstreetmap.org/copyright",
    use: "Map data, by its contributors",
  },
];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 border-t pt-6">
      <h2 className="font-display text-title text-phosphor">{title}</h2>
      {children}
    </section>
  );
}

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-8 p-4 py-10 sm:p-8">
      <title>About - Radar</title>
      <h1 className="font-display text-heading text-bright sm:text-display">
        A personal flight radar
      </h1>
      <p>
        Planes broadcast who they are and where they are. Volunteers pick those broadcasts up with
        small receivers and share them. Radar draws what they hear.
      </p>
      <Block title="How to read it">
        <p>
          <span className="text-phosphor">Green</span> planes are above 10,000 ft,{" "}
          <span className="text-low">blue</span> ones are below it, and{" "}
          <span className="text-alarm">red</span> ones report an emergency. The dashed circle is the
          edge of the area radar asked about.
        </p>
        <p>
          Positions arrive about every 15 seconds. In between, planes are moved along their last
          known track, for up to a minute.
        </p>
      </Block>
      <Block title="What it cannot show">
        <p>
          Places without receivers look empty even when planes are there. Routes are the usual ones
          for a callsign, so they can be wrong today. Do not use any of this to fly.
        </p>
      </Block>
      <Block title="Sources">
        <ul className="divide-y border-y">
          {SOURCES.map(({ name, href, use }) => (
            <li key={name} className="flex flex-wrap justify-between gap-x-6 py-2">
              <a
                className="text-bright underline decoration-edge underline-offset-4 hover:text-phosphor"
                href={href}
                target="_blank"
                rel="noreferrer"
              >
                {name}
              </a>
              <span className="text-dim">{use}</span>
            </li>
          ))}
        </ul>
      </Block>
      <p className="border-t pt-6">
        Made by{" "}
        <a className="underline" href="https://abhisheksan.com" target="_blank" rel="noreferrer">
          Abhishek Sharma
        </a>
        . The code is on{" "}
        <a
          className="underline"
          href="https://github.com/abhisheksharm-3/radar"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
        .
      </p>
    </article>
  );
}
