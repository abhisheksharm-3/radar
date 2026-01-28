export interface AdsbDbResponse {
    response: {
        aircraft?: AdsbDbAircraft;
        flightroute?: AdsbDbFlightRoute;
    }
}

export interface AdsbDbAircraft {
    type: string;
    icao_type: string;
    manufacturer: string;
    mode_s: string;
    registration: string;
    registered_owner: string;
    url_photo: string | null;
    url_photo_thumbnail: string | null;
}

export interface AdsbDbFlightRoute {
    callsign: string;
    airline?: {
        name: string;
        icao: string;
        country: string;
    };
    origin?: AdsbDbAirport;
    destination?: AdsbDbAirport;
}

export interface AdsbDbAirport {
    name: string;
    icao_code: string;
    iata_code: string;
    municipality: string;
    country_name: string;
}

export async function fetchEnrichedData(modeS: string, callsign?: string): Promise<AdsbDbResponse | null> {
    if (!modeS) return null;

    let url = `https://api.adsbdb.com/v0/aircraft/${modeS}`;
    if (callsign) {
        url += `?callsign=${callsign}`;
    }

    try {
        const res = await fetch(url);
        if (!res.ok) return null;
        return await res.json();
    } catch (e) {
        console.error("Failed to fetch enriched data", e);
        return null;
    }
}
