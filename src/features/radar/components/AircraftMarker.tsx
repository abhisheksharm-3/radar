import { Marker } from 'react-leaflet'
import L from 'leaflet'
import type { Aircraft } from '../types'
import { RadarPopup } from './RadarPopup'
import { memo } from 'react'

interface AircraftMarkerProps {
    aircraft: Aircraft;
    onSelect: (hex: string) => void;
}

// Separate icon creation to avoid re-creating on every render if possible, 
// though it depends on aircraft data. We'll optimize by memoizing the component.
const createAircraftIcon = (ac: Aircraft) => {
    const heading = ac.track || 0

    // PRIORITY: Flight (Callsign) -> Registration -> Hex
    // We strictly avoid "ownOp" (Airline Name) here because it causes clutter (e.g., "United Airlines" vs "UAL123").
    // For pure ATC feel, the callsign is correct.
    const rawLabel = ac.flight?.trim() || ac.r || ac.hex;
    const label = rawLabel?.replace(/</g, "&lt;").replace(/>/g, "&gt;"); // Basic sanitization

    // Determine icon color based on altitude (example logic for sci-fi depth)
    const altitude = typeof ac.alt_baro === 'number' ? ac.alt_baro : parseInt(String(ac.alt_baro || 0));
    const isHighAlt = altitude > 30000;
    const iconColor = isHighAlt ? '#00ff41' : '#00f0ff'; // Green high, Cyan low

    return L.divIcon({
        html: `
            <div class="relative group">
                <div style="transform: rotate(${heading - 45}deg); font-size: 20px; line-height: 1; filter: drop-shadow(0 0 5px ${iconColor}); color: ${iconColor}; transition: all 0.3s;">
                    ✈
                </div>
                <!-- Label: Only show on hover or if important to reduce clutter, OR show always but small -->
                <div class="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/80 border border-primary/20 px-1 py-[1px] rounded-none text-[8px] font-mono text-primary/90 z-10 pointer-events-none shadow-[0_0_10px_rgba(0,0,0,0.8)] table-lable">
                    ${label}
                </div>
            </div>
        `,
        className: 'bg-transparent',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
    })
}

export const AircraftMarker = memo(function AircraftMarker({ aircraft, onSelect }: AircraftMarkerProps) {
    if (typeof aircraft.lat !== 'number' || typeof aircraft.lon !== 'number') return null;

    return (
        <Marker
            position={[aircraft.lat, aircraft.lon]}
            icon={createAircraftIcon(aircraft)}
            eventHandlers={{
                click: () => onSelect(aircraft.hex)
            }}
        >
            <RadarPopup aircraft={aircraft} />
        </Marker>
    )
});
