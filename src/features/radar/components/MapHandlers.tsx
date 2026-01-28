import { useMap, useMapEvents } from 'react-leaflet'
import { useEffect } from 'react'

interface MapRecenterProps {
    lat: number;
    lon: number;
}

export function MapRecenter({ lat, lon }: MapRecenterProps) {
    const map = useMap()
    useEffect(() => {
        // Only flyTo if distance is significant? Or setView. 
        // setView is instant/standard.
        map.setView([lat, lon])
    }, [lat, lon, map])
    return null
}

interface MapEventsProps {
    onCenterChange: (center: { lat: number; lon: number }) => void;
    onZoomChange?: (zoom: number) => void;
}

export function MapEvents({ onCenterChange, onZoomChange }: MapEventsProps) {
    const map = useMapEvents({
        moveend: () => {
            const center = map.getCenter();
            onCenterChange({ lat: center.lat, lon: center.lng });
        },
        zoomend: () => {
            if (onZoomChange) {
                onZoomChange(map.getZoom());
            }
        }
    })
    return null
}
