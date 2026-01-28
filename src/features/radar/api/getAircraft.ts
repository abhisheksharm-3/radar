import { fetchJson } from "@/lib/api-client";
import type { AircraftResponse, TraceData } from "../types";


export const getAircraftByPoint = async (lat: number, lon: number, radius: number = 250): Promise<AircraftResponse> => {
    return fetchJson<AircraftResponse>(`/point/${lat}/${lon}/${radius}`);
};

export const getAircraftByHex = async (hex: string): Promise<AircraftResponse> => {
    return fetchJson<AircraftResponse>(`/hex/${hex}`);
};

export const getAircraftTrace = async (hex: string): Promise<TraceData> => {
    return fetchJson<TraceData>(`/trace/${hex}`);
};
