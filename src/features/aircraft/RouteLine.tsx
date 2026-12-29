/** Where a callsign usually flies from and to. */
import type { Aircraft } from "../../../shared/aircraft.ts";
import { useRoute } from "./flightDetails.ts";

export function RouteLine({ plane }: { plane: Aircraft }) {
  const { data: route, isLoading } = useRoute(plane);
  if (!route) {
    return (
      <p className="text-sm text-dim">{isLoading ? "Looking up the route" : "Route not known"}</p>
    );
  }
  const { origin, destination, airline } = route;
  return (
    <div>
      <p className="flex items-center gap-3 font-display text-title text-bright">
        {origin.iata_code}
        <span aria-hidden="true" className="h-px grow bg-edge" />
        <span className="sr-only">to</span>
        <span aria-hidden="true" className="text-phosphor">
          &gt;
        </span>
        <span aria-hidden="true" className="h-px grow bg-edge" />
        {destination.iata_code}
      </p>
      <p className="flex justify-between gap-4 text-sm">
        <span>{origin.municipality}</span>
        <span className="text-right">{destination.municipality}</span>
      </p>
      <p className="mt-1 text-sm text-dim">
        {airline ? `${airline.name}, usual` : "Usual"} route for {plane.callsign}
      </p>
    </div>
  );
}
