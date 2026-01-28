import { useQuery } from "@tanstack/react-query";
import { getAircraftByPoint } from "../api/getAircraft";

export const useAircraftData = (lat: number, lon: number, radius: number = 250) => {
    return useQuery({
        queryKey: ["aircraft", lat, lon, radius],
        queryFn: () => getAircraftByPoint(lat, lon, radius),
        refetchInterval: 15000, // 15 second polling
        staleTime: 10000,
        refetchOnWindowFocus: false,
        placeholderData: (previousData) => previousData, // Keep previous data while fetching new location
    });
};
