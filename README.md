# Radar

Live planes on a green terminal radar. My own small Flightradar24: [ra-dar.vercel.app](https://ra-dar.vercel.app)

![The radar scope over London, with the nearest plane and its route](docs/radar.png)

## Why it exists

I saw a Reddit post by someone who had bought a spare LCD display and built a plane tracker for it. I wanted that cool thing too, and I kind of love planes. So I made my own.

- **Scope**, the home page: planes within 60 nautical miles, and where the nearest one is going.
- **Map**: every plane in view, with its route, photo and flight data. Airports show runways and radio frequencies. Rain radar is one button away.
- **Data**: the same planes as a table you can sort and search.
- **Wall display**, at [/tracking?wall](https://ra-dar.vercel.app/tracking?wall): clock, weather and local traffic, for a spare screen. It keeps the screen awake.

## The interesting part

[`server/feed.ts`](server/feed.ts). The free flight feeds allow one request a second, or 500 a day, for everyone who opens this site together. So the browser never calls them. One function does, and it:

- rounds every position to a grid, so people looking at the same city share one request
- reuses each reply for 15 seconds
- spaces requests out to stay under the limit, though a second copy of the function would not know about the first
- moves to the second feed when the first fails, and says so on screen
- never hides old data: replies carry the time they were fetched, and the page shows it

## What doesn't work

- **Free feeds can change.** The first one began asking for a key and the map went empty. The two used now, or any other source below, could do the same.
- Empty sky can mean no receivers. Coverage comes from volunteers, and it is thinner over India than over Europe or the US.
- Routes are the usual ones for a callsign. A route that doesn't fit the plane's position is hidden, but a wrong one can still slip through.
- Planes move on screen between updates by guessing from their last speed and direction.
- The path behind a plane starts when you open the page. There is no flight history.
- The map needs WebGL 2 and downloads about 520 KB of code. The other pages stay under 110 KB.
- Rain radar is blurry when zoomed in, because the free images stop at zoom 7.

## Run it

Needs Node 24. There are no keys to set up.

```bash
npm install
npm run dev
```

`npm run typecheck`, `npm run check`, `npm test` and `npm run build` are what CI runs. `npm run airports` downloads fresh airport data.

## Sources

| Data | Source | Terms |
|---|---|---|
| Live positions | [adsb.fi](https://adsb.fi/) | Personal, non-commercial use, with credit |
| Live positions, backup | [adsb.lol](https://adsb.lol/) | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| Aircraft and routes | [adsbdb](https://www.adsbdb.com/) | Routes are the work of David Taylor, Edinburgh and Jim Mason, Glasgow, and may not be copied into other databases |
| Aircraft photos | [airport-data.com](https://airport-data.com/) | Linked from adsbdb |
| Airports, runways, radio | [OurAirports](https://ourairports.com/data/) | Public domain |
| Weather | [Open-Meteo](https://open-meteo.com/) | CC BY 4.0, non-commercial use |
| Rain radar | [RainViewer](https://www.rainviewer.com/) | Personal use, with credit |
| Map | [OpenFreeMap](https://openfreemap.org/), [OpenMapTiles](https://openmaptiles.org/), [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors | ODbL for the map data |

Fonts: [Departure Mono](https://departuremono.com/) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), both under the SIL Open Font License.

## History

| Date | What changed |
|---|---|
| 28 Jan 2026 | First version: map, data table, screensaver and airports |
| 30 Dec 2026 | Rebuilt: new feeds with a backup, new map, new design, real numbers instead of made-up ones, tests and CI |

## Parked

I built this in January 2026, in one commit, because I wanted my own flight radar. Later that year its flight feed and its map both began asking for keys, and the site went empty. In December I rebuilt it on sources that need no key and redrew the screens. It does what I wanted it to do, so it stops here. It works as of 30 December 2026, for as long as the free feeds last.
