import { useQuery } from "@tanstack/react-query";
import { getAircraftTrace } from "../api/getAircraft";

export const useAircraftTrace = (hex: string | null) => {
    return useQuery({
        queryKey: ["aircraft-trace", hex],
        queryFn: () => getAircraftTrace(hex!),
        enabled: !!hex,
        refetchInterval: 60000,
        staleTime: 60000,
        refetchOnWindowFocus: false,
    });
};
