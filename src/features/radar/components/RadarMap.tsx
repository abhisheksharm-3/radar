import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import { useTransition, useEffect, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import type { Aircraft } from '../types'
import { AircraftMarker } from './AircraftMarker'
import { AirportMarker } from './AirportMarker'
import { useAirports } from '../hooks/useAirports'
import { MapRecenter, MapEvents } from './MapHandlers'
import { Focus, Scan, CloudRain } from 'lucide-react'

// Env var for OWM
const OWM_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

interface RadarMapProps {
    onSelect?: (hex: string) => void
    selectedHex?: string | null
    onSelectAirport?: (icao: string) => void
    aircraft?: Aircraft[]
    center: { lat: number; lon: number }
    onCenterChange: (center: { lat: number; lon: number }) => void
    onToggleScreensaver: () => void
    isScreensaver?: boolean
}

// Internal component to handle smooth following
function CameraController({ active, center }: { active: boolean, center: { lat: number, lon: number } }) {
    const map = useMap();

    useEffect(() => {
        if (active) {
            // Smooth pan to target
            map.flyTo([center.lat, center.lon], map.getZoom(), {
                animate: true,
                duration: 1.0 // Smooth laggy follow effect
            });
        }
    }, [active, center, map]);

    return null;
}

export function RadarMap({
    onSelect,
    selectedHex,
    aircraft,
    center,
    onCenterChange,
    onToggleScreensaver,
    isScreensaver,
    onSelectAirport
}: RadarMapProps) {
    const [, startTransition] = useTransition();
    const [isFollowing, setIsFollowing] = useState(false);
    const [showWeather, setShowWeather] = useState(false);

    // Dynamic Airports
    const [zoom, setZoom] = useState(10);
    const { airports: visibleAirports } = useAirports(center, zoom);

    const handleSelect = (hex: string) => {
        startTransition(() => {
            onSelect?.(hex);
            setIsFollowing(true); // Auto-follow on select
        });
    };

    // Follow Logic: Update center when selected aircraft moves
    useEffect(() => {
        if (isFollowing && selectedHex && aircraft) {
            const target = aircraft.find(a => a.hex === selectedHex);
            if (target && typeof target.lat === 'number' && typeof target.lon === 'number') {
                // We don't call onCenterChange here to avoid rapid state updates in parent
                // Instead we pass the target pos to CameraController locally if we want purely visual follow
                // BUT, if we want the "center" prop to stay in sync, we should call onCenterChange.
                // Let's rely on CameraController for the visual move, but we might desync from parent "center" prop.
                // Actually, let's keep it simple: Update parent.
                if (target.lat !== center.lat || target.lon !== center.lon) {
                    onCenterChange({ lat: target.lat, lon: target.lon });
                }
            }
        }
    }, [isFollowing, selectedHex, aircraft, onCenterChange]);
    // Note: 'center' dependency removed to avoid loops, only derived from aircraft

    // Disable follow if selection cleared
    useEffect(() => {
        if (!selectedHex) setIsFollowing(false);
    }, [selectedHex]);

    return (
        <div className="h-full w-full relative group">
            <MapContainer
                center={[center.lat, center.lon]}
                zoom={10}
                className="h-full w-full bg-black outline-none"
                zoomControl={false}
            >
                {/* Only use MapRecenter if NOT following (allow manual drag), OR if following use CameraController */}
                {!isFollowing && <MapRecenter lat={center.lat} lon={center.lon} />}

                {isFollowing && <CameraController active={isFollowing} center={center} />}

                <MapEvents
                    onCenterChange={(newCenter) => {
                        // If user manually drags, disable follow
                        if (isFollowing) setIsFollowing(false);
                        onCenterChange(newCenter);
                    }}
                    onZoomChange={setZoom}
                />

                <TileLayer
                    attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />

                {/* Weather Overlay (Clouds) */}
                {showWeather && OWM_API_KEY && (
                    <TileLayer
                        url={`https://tile.openweathermap.org/map/clouds_new/{z}/{x}/{y}.png?appid=${OWM_API_KEY}`}
                        opacity={0.5}
                    />
                )}

                {/* AIRPORTS (DYNAMIC LOCAL DB) */}
                {visibleAirports.map((airport) => (
                    <AirportMarker
                        key={airport.icao}
                        airport={airport}
                        onSelect={onSelectAirport}
                    />
                ))}

                {aircraft?.map((ac) => (
                    <AircraftMarker
                        key={ac.hex}
                        aircraft={ac}
                        onSelect={handleSelect}
                    />
                ))}
            </MapContainer>

            {/* Controls Overlay */}
            {!isScreensaver && (
                <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2 items-end">

                    {/* Follow Toggle */}
                    {selectedHex && (
                        <button
                            onClick={() => setIsFollowing(!isFollowing)}
                            className={`backdrop-blur border px-3 py-2 text-xs font-mono uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2 ${isFollowing
                                ? 'bg-primary/20 border-primary text-primary shadow-[0_0_15px_rgba(0,255,65,0.3)]'
                                : 'bg-black/40 border-primary/30 text-primary/60 hover:text-primary hover:border-primary'
                                }`}
                        >
                            {isFollowing ? <Focus className="w-4 h-4 animate-pulse" /> : <Scan className="w-4 h-4" />}
                            {isFollowing ? 'LOCKED' : 'TRACK LINK'}
                        </button>
                    )}

                    {/* Weather Toggle */}
                    <button
                        onClick={() => setShowWeather(!showWeather)}
                        disabled={!OWM_API_KEY}
                        title={!OWM_API_KEY ? "Missing API Key" : "Toggle Weather Layer"}
                        className={`backdrop-blur border px-3 py-2 text-xs font-mono uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2 ${!OWM_API_KEY ? 'opacity-50 cursor-not-allowed bg-red-500/10 border-red-500/30' :
                            showWeather
                                ? 'bg-blue-500/20 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.3)]'
                                : 'bg-black/40 border-primary/30 text-primary/60 hover:text-primary hover:border-primary'
                            }`}
                    >
                        <CloudRain className="w-4 h-4" />
                        WX RADAR
                    </button>

                    <button
                        onClick={onToggleScreensaver}
                        className="bg-black/40 backdrop-blur border border-primary/30 text-primary px-3 py-2 text-xs font-mono uppercase tracking-widest hover:bg-primary/20 transition-colors cursor-pointer"
                    >
                        Screensaver
                    </button>

                    {/* Camera Label */}
                    <div className="bg-black/80 text-primary/40 px-2 py-1 text-[8px] font-mono border-l-2 border-primary/50">
                        CAM: {isFollowing ? 'CINEMATIC_TRACK' : 'FREE_ROAM'}
                    </div>
                </div>
            )}

            {/* Cinematic Borders (only when following) */}
            <div className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${isFollowing ? 'opacity-100' : 'opacity-0'}`}>
                <div className="absolute top-8 left-8 w-32 h-[1px] bg-primary/50" />
                <div className="absolute top-8 left-8 w-[1px] h-32 bg-primary/50" />
                <div className="absolute bottom-8 right-8 w-32 h-[1px] bg-primary/50" />
                <div className="absolute bottom-8 right-8 w-[1px] h-32 bg-primary/50" />

                {/* Center Reticle */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] border border-primary/10 rounded-full flex items-center justify-center">
                    <div className="w-[180px] h-[180px] border border-primary/5 rounded-full" />
                </div>
            </div>

            {/* Global Overlay Grid */}
            <div className="absolute inset-0 pointer-events-none border-[20px] border-black/10 shadow-[inset_0_0_100px_rgba(0,0,0,0.5)] z-[400]" />
        </div >
    )
}

