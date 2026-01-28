import { useQuery } from '@tanstack/react-query';
import { fetchAirportDetails } from '../api/airport-db';


export function useAirportDetails(icao: string | undefined, enabled: boolean = false) {
    return useQuery({
        queryKey: ['airport', icao],
        queryFn: () => fetchAirportDetails(icao!),
        enabled: !!icao && enabled,
        staleTime: 1000 * 60 * 60 * 24, // Cache for 24 hours (static data)
    });
}
