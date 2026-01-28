import { useState, useEffect } from 'react';
import airportDataRaw from '../data/airports.json';
import type { Airport } from '../data/airports';

// Transform the raw object map into an array for easier filtering
// The raw data is { "ICAO": { ... } }
// We cast it to Airport type, assuming the JSON generally matches
const ALL_AIRPORTS = Object.values(airportDataRaw).map(a => ({
    ...a,
    // Ensure critical fields exist or provide defaults
    icao: (a as any).icao || '',
    lat: (a as any).lat || 0,
    lon: (a as any).lon || 0,
    name: (a as any).name || 'Unknown',
    country: (a as any).country || '',
    id: (a as any).icao // Polyfill ID with ICAO
})) as Airport[];


export function useAirports(center: { lat: number; lon: number }, zoom: number) {
    const [visibleAirports, setVisibleAirports] = useState<Airport[]>([]);

    useEffect(() => {
        // Debounce slightly to avoid heavy calculations on every frame drag
        const timer = setTimeout(() => {
            const bounds = {
                minLat: center.lat - (20 / Math.pow(2, zoom - 5)),
                maxLat: center.lat + (20 / Math.pow(2, zoom - 5)),
                minLon: center.lon - (20 / Math.pow(2, zoom - 5)),
                maxLon: center.lon + (20 / Math.pow(2, zoom - 5)),
            };

            const filtered = ALL_AIRPORTS.filter(airport => {
                // 1. Spatial Filter
                if (airport.lat < bounds.minLat || airport.lat > bounds.maxLat) return false;
                if (airport.lon < bounds.minLon || airport.lon > bounds.maxLon) return false;

                // 2. Level of Detail / Importance Filter
                // Since this dataset lacks a clean 'size' field, we use heuristics:
                // - Major airports usually have an IATA code (3 letters)
                // - Zoom < 6: Show nothing or super huge hubs (hard to detect without data)
                // - Zoom < 8: Show only IATA airports
                // - Zoom >= 8: Show all

                if (zoom < 6) return false; // Too zoomed out
                if (zoom < 9 && !airport.iata) return false; // Hide minor airfields when zoomed out

                return true;
            });

            // Limit huge lists
            setVisibleAirports(filtered.slice(0, 100)); // Hard cap to prevent lag
        }, 300);

        return () => clearTimeout(timer);
    }, [center, zoom]);

    return { airports: visibleAirports };
}
