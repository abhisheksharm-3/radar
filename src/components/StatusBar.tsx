/** The bottom line of the terminal: real numbers about the live feed and nothing else. */
import { useFeed } from "../features/aircraft/FeedContext.tsx";
import { type FeedStatus, useFeedStatus } from "../features/aircraft/useFeedStatus.ts";
import { formatAge, formatNumber, formatPoint } from "../lib/format.ts";

const LABELS: Record<FeedStatus, { text: string; color: string }> = {
  loading: { text: "Listening", color: "bg-dim" },
  live: { text: "Live", color: "bg-phosphor" },
  backup: { text: "Backup feed", color: "bg-amber" },
  stale: { text: "Old data", color: "bg-amber" },
  down: { text: "Feed down", color: "bg-alarm" },
  offline: { text: "Offline", color: "bg-alarm" },
};

const SOURCE_LINKS = { "adsb.fi": "https://adsb.fi/", "adsb.lol": "https://adsb.lol/" };

export function StatusBar() {
  const { area, snapshot } = useFeed();
  const { status, ageMs } = useFeedStatus();
  const { text, color } = LABELS[status];
  return (
    <footer className="label flex h-8 shrink-0 items-center gap-4 overflow-hidden border-t bg-panel pr-4 whitespace-nowrap">
      <span className={`flex h-full items-center px-3 text-void ${color}`}>{text}</span>
      {snapshot && ageMs !== undefined && (
        <>
          <span className="text-bright">{formatNumber(snapshot.aircraft.length)} planes</span>
          <span>{formatAge(ageMs)} old</span>
        </>
      )}
      <span className="hidden text-dim md:inline">
        {area.radius} nm around {formatPoint(area)}
      </span>
      {snapshot && (
        <a
          className="ml-auto underline hover:text-phosphor"
          href={SOURCE_LINKS[snapshot.source]}
          target="_blank"
          rel="noreferrer"
        >
          {snapshot.source}
        </a>
      )}
    </footer>
  );
}
