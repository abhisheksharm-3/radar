/** Says what is wrong with the planes on screen and what to do. Shows nothing when all is well. */
import { formatAge, formatPoint } from "../../lib/format.ts";
import { useFeed } from "./FeedContext.tsx";
import { useFeedStatus } from "./useFeedStatus.ts";

interface Message {
  title: string;
  text: string;
  canRetry?: boolean;
}

function useMessage(): Message | null {
  const { area, snapshot } = useFeed();
  const { status, ageMs = 0 } = useFeedStatus();
  switch (status) {
    case "loading":
      return { title: "Listening", text: `Looking for planes near ${formatPoint(area)}.` };
    case "offline":
      return {
        title: "You are offline",
        text: snapshot
          ? `These planes are ${formatAge(ageMs)} old. They update when you reconnect.`
          : "Planes appear when you reconnect.",
      };
    case "down":
      return {
        title: "No feed is answering",
        text: "Both free flight feeds failed. Radar keeps trying, more slowly each time.",
        canRetry: true,
      };
    case "stale":
      return {
        title: "Old positions",
        text: `The feed last answered ${formatAge(ageMs)} ago. These planes have moved since.`,
        canRetry: true,
      };
    default:
      return snapshot?.aircraft.length === 0
        ? {
            title: "No planes in range",
            text: "Volunteers' receivers hear nothing here. Try a wider view or another place.",
          }
        : null;
  }
}

export function FeedNotice() {
  const { retry } = useFeed();
  const message = useMessage();
  return (
    <div role="status" className="pointer-events-none max-w-sm empty:sr-only">
      {message && (
        <div className="pointer-events-auto border border-amber bg-panel p-3">
          <p className="label text-amber">{message.title}</p>
          <p className="mt-1 text-sm">{message.text}</p>
          {message.canRetry && (
            <button type="button" className="control mt-3" onClick={retry}>
              Try now
            </button>
          )}
        </div>
      )}
    </div>
  );
}
