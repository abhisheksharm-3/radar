import { useEffect, useState } from "react";

export function ClockWidget() {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Get local timezone abbreviation if possible
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const localTimeStr = time.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    const utcTimeStr = time.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });

    return (
        <div className="flex flex-col relative pl-4 border-l-2 border-primary/40">
            {/* UTC Corner Tag */}
            <div className="absolute -top-4 right-0 text-[10px] font-sans text-primary/40 tracking-widest bg-black/40 px-2 border border-primary/10">
                UTC: {utcTimeStr}
            </div>

            <div className="text-7xl font-display font-black text-primary tracking-widest leading-none flex items-baseline drop-shadow-[0_0_10px_rgba(0,255,65,0.5)]">
                {localTimeStr}
                <span className="text-2xl text-primary/70 ml-3 font-sans font-normal animate-pulse">{time.getSeconds().toString().padStart(2, '0')}</span>
            </div>

            <div className="text-sm font-mono text-primary/60 tracking-[0.2em] uppercase mt-2 flex justify-between items-center">
                <span>{time.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase()}</span>
                <span className="text-[10px] text-primary/40 border border-primary/20 px-1">{timeZone}</span>
            </div>
        </div>
    );
}
