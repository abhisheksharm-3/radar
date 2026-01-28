import { useQuery } from "@tanstack/react-query";
import { getAircraftByHex } from "@/features/radar/api/getAircraft";

export const useAircraftDetail = (hex: string | null) => {
    return useQuery({
        queryKey: ["aircraft-detail", hex],
        queryFn: () => (hex ? getAircraftByHex(hex) : Promise.reject("No Hex")),
        enabled: !!hex,
        refetchInterval: 3000,
        refetchOnWindowFocus: false,
    });
};
