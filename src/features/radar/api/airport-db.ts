export interface AirportDbResponse {
    ident: string;
    type: string;
    name: string;
    latitude_deg: number;
    longitude_deg: number;
    elevation_ft: string;
    continent: string;
    iso_country: string;
    iso_region: string;
    municipality: string;
    scheduled_service: string;
    gps_code: string;
    iata_code: string;
    local_code: string;
    home_link: string;
    wikipedia_link: string;
    keywords: string;
    icao_code: string;
    runways: AirportRunway[];
    freqs: AirportFreq[];
    navaids: AirportNavaid[];
}

export interface AirportRunway {
    id: string;
    airport_ref: string;
    airport_ident: string;
    length_ft: string;
    width_ft: string;
    surface: string;
    lighted: string;
    closed: string;
    le_ident: string;
    he_ident: string;
    le_heading_degT: string;
    he_heading_degT: string;
}

export interface AirportFreq {
    id: string;
    airport_ref: string;
    airport_ident: string;
    type: string;
    description: string;
    frequency_mhz: string;
}

export interface AirportNavaid {
    id: string;
    ident: string;
    name: string;
    type: string;
    frequency_khz: string;
    usageType: string;
    associated_airport: string;
}

const API_BASE = "https://airportdb.io/api/v1/airport";

export async function fetchAirportDetails(icao: string): Promise<AirportDbResponse | null> {
    const apiKey = import.meta.env.VITE_AIRPORTDB_API_KEY;
    if (!apiKey) {
        console.warn("AirportDB API Key missing");
        return null;
    }

    try {
        const res = await fetch(`${API_BASE}/${icao}?apiToken=${apiKey}`);
        if (!res.ok) return null;
        return await res.json();
    } catch (e) {
        console.error("AirportDB Fetch Error", e);
        return null;
    }
}
