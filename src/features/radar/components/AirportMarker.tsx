import { Marker, Tooltip } from "react-leaflet";
import type { Airport } from "../data/airports";
import { divIcon } from "leaflet";
import { useState } from "react";
import { useAirportDetails } from "../hooks/useAirportDetails";
import { Loader2, Radio, Ruler } from "lucide-react";

interface AirportMarkerProps {
    airport: Airport;
    onSelect?: (icao: string) => void;
}

export function AirportMarker({ airport, onSelect }: AirportMarkerProps) {
    const [isHovered, setIsHovered] = useState(false);

    // Fetch deep intel only on hover to save API quota
    const { data: details, isLoading } = useAirportDetails(airport.icao, isHovered || false); // (Keep simple hover check)

    const icon = divIcon({
        className: 'bg-transparent',
        html: `
            <div class="relative group">
                <!-- Outer Ring -->
                <div class="absolute -inset-2 rounded-full border border-blue-500/30 opacity-0 group-hover:opacity-100 group-hover:scale-150 transition-all duration-500"></div>
                
                <!-- Core Marker -->
                <div class="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_10px_#3b82f6] group-hover:bg-blue-400 transition-colors"></div>
            </div>
        `,
        iconSize: [8, 8],
        iconAnchor: [4, 4]
    });

    return (
        <Marker
            position={[airport.lat, airport.lon]}
            icon={icon}
            eventHandlers={{
                mouseover: () => setIsHovered(true),
                mouseout: () => setIsHovered(false),
                click: () => onSelect?.(airport.icao)
            }}
        >
            <Tooltip
                offset={[0, -10]}
                direction="top"
                className="!bg-black/95 !border !border-blue-500/50 !text-blue-400 !font-mono !p-0 !rounded-sm !shadow-[0_0_15px_rgba(59,130,246,0.3)] !bg-transparent min-w-[200px]"
                opacity={1}
            >
                <div className="flex flex-col">
                    {/* Header */}
                    <div className="bg-blue-500/10 p-2 border-b border-blue-500/20">
                        <span className="text-[9px] uppercase tracking-widest text-blue-500/60 block">STRATEGIC NODE</span>
                        <div className="flex justify-between items-baseline">
                            <span className="text-sm font-bold text-white leading-none">{airport.icao}</span>
                            <span className="text-xs text-blue-300">{airport.iata}</span>
                        </div>
                        <span className="text-[9px] text-blue-400/80 truncate block mt-1">{airport.name}</span>
                    </div>

                    {/* Deep Intel Section */}
                    {isHovered && (
                        <div className="p-2 space-y-2">
                            {isLoading ? (
                                <div className="flex items-center gap-2 text-[9px] text-blue-500/50">
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    FETCHING INTEL...
                                </div>
                            ) : details ? (
                                <>
                                    {/* Runways */}
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1 text-[9px] text-blue-500/60 border-b border-blue-500/10 pb-1">
                                            <Ruler className="w-3 h-3" />
                                            <span>RUNWAYS ({details.runways?.length || 0})</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-1">
                                            {details.runways?.slice(0, 4).map(r => (
                                                <div key={r.id} className="text-[9px] text-white bg-blue-500/5 px-1 rounded flex justify-between">
                                                    <span>{r.le_ident}/{r.he_ident}</span>
                                                    <span className="text-blue-500/50">{r.length_ft}'</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Frequencies */}
                                    <div className="space-y-1 pt-1">
                                        <div className="flex items-center gap-1 text-[9px] text-blue-500/60 border-b border-blue-500/10 pb-1">
                                            <Radio className="w-3 h-3" />
                                            <span>COMMS</span>
                                        </div>
                                        <div className="space-y-0.5">
                                            {details.freqs?.slice(0, 3).map(f => (
                                                <div key={f.id} className="text-[9px] flex justify-between">
                                                    <span className="text-blue-300 truncate w-20">{f.description}</span>
                                                    <span className="text-white bg-blue-500/10 px-1 rounded">{f.frequency_mhz}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="text-[9px] text-blue-500/30 italic">
                                    NO SECURE LINK (Add API Key)
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </Tooltip>
        </Marker>
    );
}
