import { useState, useEffect, useMemo } from "react"
import { RadarMap } from "@/features/radar/components/RadarMap"
import { AircraftPanel } from "@/features/aircraft-details/components/AircraftPanel"
import { FilterPanel } from "@/features/radar/components/FilterPanel"
import { ScreensaverOverlay } from "@/features/screensaver/ScreensaverOverlay"
import { useAircraftData } from "@/features/radar/hooks/useAircraftData"

export function TrackingPage() {
    const [selectedHex, setSelectedHex] = useState<string | null>(null)
    const [selectedAirport, setSelectedAirport] = useState<string | null>(null);
    const [center, setCenter] = useState({ lat: 51.4700, lon: -0.4543 })
    const [queryCenter, setQueryCenter] = useState({ lat: 51.4700, lon: -0.4543 })
    const [isScreensaver, setIsScreensaver] = useState(false)

    // Filter State
    const [filters, setFilters] = useState({
        minAlt: 0,
        maxAlt: 60000,
        minSpeed: 0,
        squawk: ''
    });

    // Data Fetching uses decoupled query center to avoid rapid re-fetching during follow mode
    const { data } = useAircraftData(queryCenter.lat, queryCenter.lon, 50)

    // PERSISTENCE: Keep track of selected aircraft data to prevent it disappearing on refresh
    const [persistedSelection, setPersistedSelection] = useState<any>(null);

    useEffect(() => {
        if (selectedHex && data?.ac) {
            const found = data.ac.find((a: any) => a.hex === selectedHex);
            if (found) {
                setPersistedSelection(found);
            }
        } else if (!selectedHex) {
            setPersistedSelection(null);
        }
    }, [data, selectedHex]);

    // Compute Displayed Aircraft (Persisted + Filtered)
    const displayedAircraft = useMemo(() => {
        let list = [...(data?.ac || [])];

        // 1. Merge persisted aircraft if missing
        if (selectedHex && persistedSelection) {
            if (!list.find(a => a.hex === selectedHex)) {
                list.push(persistedSelection);
            }
        }

        // 2. Apply Filters
        return list.filter(ac => {
            // ALWAYS show selected aircraft
            if (selectedHex && ac.hex.toLowerCase() === selectedHex.toLowerCase()) return true;

            const alt = typeof ac.alt_baro === 'number' ? ac.alt_baro : 0;
            const speed = ac.gs || 0;
            const squawk = ac.squawk || '';

            if (alt < filters.minAlt) return false;
            if (alt > filters.maxAlt) return false;
            if (speed < filters.minSpeed) return false;
            if (filters.squawk && !squawk.includes(filters.squawk)) return false;

            return true;
        });

    }, [data, persistedSelection, selectedHex, filters]);


    // Handle Map Moves
    const handleCenterChange = (newCenter: { lat: number; lon: number }) => {
        setCenter(newCenter);

        // Only update query center if moved significantly (> ~5km approx 0.05 deg)
        // This prevents API spam when "following" a plane usually
        const distLat = Math.abs(newCenter.lat - queryCenter.lat);
        const distLon = Math.abs(newCenter.lon - queryCenter.lon);

        if (distLat > 0.05 || distLon > 0.05) {
            setQueryCenter(newCenter);
        }
    };

    // Initial Geolocation
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const coords = {
                        lat: position.coords.latitude,
                        lon: position.coords.longitude
                    };
                    setCenter(coords);
                    setQueryCenter(coords);
                },
                (error) => { console.warn("Geo error", error) }
            )
        }
    }, [])

    // Handlers
    const handleSelectAircraft = (hex: string | null) => {
        if (hex && data?.ac) {
            const found = data.ac.find((a: any) => a.hex === hex);
            if (found) {
                setPersistedSelection(found);
            }
        }
        setSelectedHex(hex);
        if (hex) setSelectedAirport(null); // Mutually exclusive
    };

    const handleSelectAirport = (icao: string | null) => {
        setSelectedAirport(icao);
        if (icao) setSelectedHex(null); // Mutually exclusive
    };

    return (
        <div className="flex-1 relative bg-black flex overflow-hidden">
            <div className="flex-1 relative">
                <RadarMap
                    onSelect={handleSelectAircraft}
                    selectedHex={selectedHex}
                    onSelectAirport={handleSelectAirport} // Pass handler
                    aircraft={displayedAircraft}
                    center={center}
                    onCenterChange={handleCenterChange}
                    onToggleScreensaver={() => setIsScreensaver(true)}
                    isScreensaver={isScreensaver}
                />

                {/* Filter Panel (Hidden in screensaver) */}
                {!isScreensaver && (
                    <FilterPanel filters={filters} onFilterChange={setFilters} />
                )}

                {isScreensaver && (
                    <ScreensaverOverlay
                        aircraft={data?.ac || []}
                        center={center}
                        onExit={() => setIsScreensaver(false)}
                    />
                )}
            </div>

            {/* Hide Panel in Screensaver Mode */}
            <div className={isScreensaver ? "hidden" : "block"}>
                <AircraftPanel
                    hex={selectedHex}
                    airportIcao={selectedAirport}
                    aircraft={displayedAircraft.find((a: any) => a.hex === selectedHex)}
                    onClose={() => {
                        setSelectedHex(null);
                        setSelectedAirport(null);
                    }}
                />
            </div>
        </div>
    )
}
