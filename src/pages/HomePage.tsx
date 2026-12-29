import { Link } from "react-router";
import { useFeed } from "../features/aircraft/FeedContext.tsx";
import { FeedNotice } from "../features/aircraft/FeedNotice.tsx";
import { NearestPlane } from "../features/aircraft/NearestPlane.tsx";
import { SCOPE_RANGE_NM, Scope } from "../features/scope/Scope.tsx";
import { PlacePicker } from "../features/view/PlacePicker.tsx";
import { placeNear } from "../features/view/places.ts";
import { useView } from "../features/view/ViewContext.tsx";
import { formatPoint } from "../lib/format.ts";

export default function HomePage() {
  const { view } = useView();
  const { snapshot } = useFeed();
  const place = placeNear(view)?.name ?? formatPoint(view);
  return (
    <div className="mx-auto grid min-h-full max-w-7xl items-center gap-8 p-4 sm:p-8 lg:grid-cols-[380px_1fr] lg:gap-16">
      <title>Radar</title>
      <div className="space-y-6">
        <h1 className="font-display text-heading text-balance text-bright sm:text-display">
          What is flying over {place}?
        </h1>
        <PlacePicker />
        <FeedNotice />
        {snapshot && <NearestPlane from={view} />}
        <div className="flex flex-wrap gap-2">
          <Link
            to="/tracking"
            className="control border-phosphor bg-phosphor px-6 text-void hover:bg-bright hover:text-void"
          >
            Open the map
          </Link>
          <Link to="/tracking?wall" className="control">
            Wall display
          </Link>
        </div>
      </div>
      <figure className="mx-auto w-full max-w-[min(100%,calc(100dvh-10rem))]">
        <Scope />
        <figcaption className="label mt-3 flex justify-between gap-4 text-dim">
          <span>Range {SCOPE_RANGE_NM} nm</span>
          <span>
            <span className="text-low">Below</span> / <span className="text-phosphor">above</span>{" "}
            10,000 ft
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
