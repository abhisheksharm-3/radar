import { Outlet } from "react-router-dom"
import { Navbar } from "./Navbar"
import { useEffect, useState } from "react"

export function AppShell() {
    const [networkStats, setNetworkStats] = useState({
        rtt: 0,
        downlink: 0,
        effectiveType: 'unknown',
        online: navigator.onLine
    })

    useEffect(() => {
        // Function to update network info
        const updateNetworkInfo = () => {
            // @ts-ignore - navigator.connection is not standard in all TS lib
            const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
            if (connection) {
                setNetworkStats(prev => ({
                    ...prev,
                    rtt: connection.rtt || 0,
                    downlink: connection.downlink || 0,
                    effectiveType: connection.effectiveType || 'unknown',
                    online: navigator.onLine
                }));
            } else {
                setNetworkStats(prev => ({ ...prev, online: navigator.onLine }));
            }
        };

        window.addEventListener('online', updateNetworkInfo);
        window.addEventListener('offline', updateNetworkInfo);

        // @ts-ignore
        if (navigator.connection) {
            // @ts-ignore
            navigator.connection.addEventListener('change', updateNetworkInfo);
        }

        updateNetworkInfo(); // Initial call

        return () => {
            window.removeEventListener('online', updateNetworkInfo);
            window.removeEventListener('offline', updateNetworkInfo);
            // @ts-ignore
            if (navigator.connection) {
                // @ts-ignore
                navigator.connection.removeEventListener('change', updateNetworkInfo);
            }
        };
    }, []);

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col font-mono selection:bg-primary selection:text-black relative overflow-hidden">
            {/* Top decorative border */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent z-[100]" />

            <Navbar />
            <main className="flex-1 flex flex-col relative overflow-hidden">
                <Outlet />
            </main>

            <footer className="border-t border-primary/20 bg-black/80 py-1 px-4 flex justify-between items-center text-[10px] text-primary/60 font-mono uppercase tracking-widest z-50 backdrop-blur-md h-8 select-none">
                <div className="flex gap-6 items-center">
                    <span className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${networkStats.online ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                        SYS: {networkStats.online ? 'ONLINE' : 'OFFLINE'}
                    </span>
                    <span className="hidden md:inline">NET_LATENCY: {networkStats.rtt}ms</span>
                    <span className="hidden md:inline">DOWNLINK: {networkStats.downlink}Mbps</span>
                    <span className="hidden md:inline text-primary/40">CONN_TYPE: {networkStats.effectiveType.toUpperCase()}</span>
                </div>

                <div className="flex gap-6 items-center">
                    <span className="opacity-50 hover:opacity-100 transition-opacity cursor-pointer">RADAR PROJECT © {new Date().getFullYear()}</span>
                    <a href="https://abhisheksan.com" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors text-primary/80 font-bold border-b border-transparent hover:border-primary/50">
                        DEV: ABHISHEK SHARMA
                    </a>
                    <span className="opacity-50">SRC: AIRPLANES.LIVE</span>
                </div>
            </footer>
        </div>
    )
}
