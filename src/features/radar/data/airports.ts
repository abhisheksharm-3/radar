export interface Airport {
    icao: string;
    iata?: string;
    name: string;
    city?: string;
    state?: string;
    country: string;
    elevation?: number;
    lat: number;
    lon: number;
    tz?: string;
    type?: string;
    // ID is optional or derived from ICAO if needed for keying
    id?: string;
}

// Re-export an empty list or just valid type to prevent breaks if something still imports it
// But really we want to deprecate the static list.
export const AIRPORTS: Airport[] = [];
