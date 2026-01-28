import { useQuery } from "@tanstack/react-query";
import { fetchEnrichedData } from "../api/adsb-db";

export function useEnrichedData(modeS: string | undefined, callsign: string | undefined) {
    return useQuery({
        queryKey: ['enriched-data', modeS, callsign],
        queryFn: () => fetchEnrichedData(modeS!, callsign),
        enabled: !!modeS,
        staleTime: 1000 * 60 * 60, // Cache for 1 hour
        retry: 2,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
    });
}
