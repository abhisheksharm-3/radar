import { useEffect, useState } from "react";

export function NetworkMonitor() {
    const [stats, setStats] = useState({
        rtt: 0,
        downlink: 0,
        effectiveType: 'unknown',
        online: navigator.onLine,
        packetsIn: 0,
        packetsOut: 0
    });

    useEffect(() => {
        const updateNetworkInfo = () => {
            // @ts-ignore
            const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
            if (connection) {
                setStats(prev => ({
                    ...prev,
                    rtt: connection.rtt || 0,
                    downlink: connection.downlink || 0,
                    effectiveType: connection.effectiveType || 'unknown',
                    online: navigator.onLine
                }));
            }
        };

        // Simulate packet traffic for visual effect
        const packetInterval = setInterval(() => {
            setStats(prev => ({
                ...prev,
                packetsIn: prev.packetsIn + Math.floor(Math.random() * 10),
                packetsOut: prev.packetsOut + Math.floor(Math.random() * 5)
            }));
        }, 500);

        window.addEventListener('online', updateNetworkInfo);
        window.addEventListener('offline', updateNetworkInfo);
        // @ts-ignore
        if (navigator.connection) navigator.connection.addEventListener('change', updateNetworkInfo);

        updateNetworkInfo();

        return () => {
            clearInterval(packetInterval);
            window.removeEventListener('online', updateNetworkInfo);
            window.removeEventListener('offline', updateNetworkInfo);
            // @ts-ignore
            if (navigator.connection) navigator.connection.removeEventListener('change', updateNetworkInfo);
        };
    }, []);

    const Bar = ({ value, max = 100, color = "bg-primary" }: { value: number, max?: number, color?: string }) => (
        <div className="h-1 w-full bg-primary/10 overflow-hidden flex">
            <div
                className={`h-full ${color} transition-all duration-300 ease-out`}
                style={{ width: `${Math.min((value / max) * 100, 100)}%` }}
            />
        </div>
    );

    return (
        <div className="font-mono text-[10px] space-y-3 select-none pointer-events-none mt-auto pt-4 border-t border-primary/10">
            <div className="flex justify-between items-center text-primary/40 mb-2">
                <span className="tracking-[0.2em]">NETWORK_UPLINK</span>
                <span className={`animate-pulse ${stats.online ? 'text-primary' : 'text-red-500'}`}>
                    {stats.online ? '● CONNECTED' : '● OFFLINE'}
                </span>
            </div>

            <div className="space-y-1">
                <div className="flex justify-between text-primary/60">
                    <span>LATENCY (RTT)</span>
                    <span>{stats.rtt} ms</span>
                </div>
                <Bar value={stats.rtt} max={200} color={stats.rtt > 100 ? "bg-amber-500" : "bg-primary"} />
            </div>

            <div className="space-y-1">
                <div className="flex justify-between text-primary/60">
                    <span>DOWNLINK</span>
                    <span>{stats.downlink} Mbps</span>
                </div>
                <Bar value={stats.downlink} max={20} color="bg-blue-500" />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
                <div className="bg-primary/5 p-2 border-l border-primary/20">
                    <div className="text-primary/40 text-[9px] tracking-wider mb-1">PACKETS_RX</div>
                    <div className="text-primary font-bold text-xs">{stats.packetsIn.toLocaleString()}</div>
                </div>
                <div className="bg-primary/5 p-2 border-l border-primary/20">
                    <div className="text-primary/40 text-[9px] tracking-wider mb-1">PACKETS_TX</div>
                    <div className="text-primary font-bold text-xs">{stats.packetsOut.toLocaleString()}</div>
                </div>
            </div>

            <div className="text-[9px] text-primary/30 text-center tracking-widest pt-2">
                TYPE: {stats.effectiveType.toUpperCase()}
            </div>
        </div>
    );
}
