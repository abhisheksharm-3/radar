import { Button } from "@/components/ui/button";
import { ClockWidget } from "./components/ClockWidget";
import { WeatherWidget } from "./components/WeatherWidget";
import { AtcList } from "./components/AtcList";
import type { Aircraft } from "@/features/radar/types";
import { Minimize } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";

interface ScreensaverOverlayProps {
    aircraft: Aircraft[];
    onExit: () => void;
    center: { lat: number; lon: number };
}

const ScanlineOverlay = () => (
    <div className="absolute inset-0 pointer-events-none z-[9998] overflow-hidden">
        {/* Subtle Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,6px_100%] pointer-events-none" />
        {/* Moving Scanline */}
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,255,65,0.05)_51%,transparent_52%)] bg-[length:100%_200vh] animate-scanline pointer-events-none" />
    </div>
);

const RadarSweep = () => (
    <div className="absolute inset-0 pointer-events-none z-[10] opacity-30">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vmax] h-[150vmax] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_270deg,rgba(0,255,65,0.2)_360deg)] rounded-full animate-[spin_4s_linear_infinite]" />
    </div>
);

import { NetworkMonitor } from "./components/NetworkMonitor";

export function ScreensaverOverlay({ aircraft, onExit, center }: ScreensaverOverlayProps) {

    useEffect(() => {
        document.body.setAttribute('data-screensaver', 'true');
        document.documentElement.requestFullscreen().catch((e) => console.log("Fullscreen blocked", e));
        return () => {
            document.body.removeAttribute('data-screensaver');
            if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
        }
    }, []);

    return createPortal(
        <div className="fixed inset-0 z-[9999] pointer-events-none bg-black/10">
            {/* Visual FX */}
            <ScanlineOverlay />
            <RadarSweep />
            <div className="absolute inset-0 bg-transparent shadow-[inset_0_0_150px_rgba(0,0,0,0.9)] pointer-events-none z-[20]" />

            {/* Left Dashboard Panel */}
            <div className="absolute top-0 left-0 h-full w-[400px] bg-black/80 backdrop-blur-md border-r border-primary/20 p-8 flex flex-col pointer-events-auto z-[30] shadow-[10px_0_50px_rgba(0,0,0,0.8)]">
                {/* Header */}
                <div className="mb-6">
                    <ClockWidget />
                    <WeatherWidget lat={center.lat} lon={center.lon} />
                </div>

                {/* Traffic List */}
                <AtcList aircraft={aircraft} />

                {/* Network Monitor */}
                <div className="mt-auto">
                    <NetworkMonitor />
                </div>

                {/* Footer Status */}
                <div className="mt-4 pt-4 border-t border-primary/20 text-[10px] text-primary/50 font-mono uppercase tracking-widest flex justify-between">
                    <span>RADAR ACTIVE</span>
                    <span className="animate-pulse text-primary">● LIVE FEED</span>
                </div>
            </div>

            {/* Exit Control */}
            <div className="absolute top-6 right-6 pointer-events-auto z-[10000]">
                <Button
                    onClick={onExit}
                    variant="outline"
                    className="bg-black/50 backdrop-blur border-primary/50 text-primary hover:bg-primary hover:text-black uppercase tracking-widest text-xs font-bold shadow-[0_0_20px_rgba(0,255,65,0.2)] transition-all hover:scale-105"
                >
                    <Minimize className="mr-2 h-4 w-4" />
                    Exit Mode
                </Button>
            </div>

            {/* Center Crosshair - REMOVED */}
        </div>,
        document.body
    );
}
