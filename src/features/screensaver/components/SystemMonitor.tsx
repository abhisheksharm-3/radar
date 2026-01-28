import { useEffect, useState } from "react";

export function SystemMonitor() {
    const [stats, setStats] = useState({
        cpu: 0,
        mem: 0,
        net: 0,
        temp: 0
    });

    useEffect(() => {
        const interval = setInterval(() => {
            setStats({
                cpu: Math.floor(Math.random() * 30) + 10,
                mem: Math.floor(Math.random() * 10) + 40,
                net: Math.floor(Math.random() * 500) + 100,
                temp: Math.floor(Math.random() * 20) + 45
            });
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    const Bar = ({ value, color = "bg-primary" }: { value: number, color?: string }) => (
        <div className="h-1 w-full bg-primary/10 overflow-hidden flex">
            <div
                className={`h-full ${color} transition-all duration-1000 ease-out`}
                style={{ width: `${value}%` }}
            />
        </div>
    );

    return (
        <div className="font-mono text-[10px] space-y-2 select-none pointer-events-none mt-auto pt-4 border-t border-primary/10">
            <div className="flex justify-between items-center text-primary/40 mb-2">
                <span className="tracking-[0.2em]">SYSTEM_MONITOR</span>
                <span className="text-primary animate-pulse">● NOMINAL</span>
            </div>

            <div className="space-y-1">
                <div className="flex justify-between text-primary/60">
                    <span>CPU_LOAD</span>
                    <span>{stats.cpu}%</span>
                </div>
                <Bar value={stats.cpu} />
            </div>

            <div className="space-y-1">
                <div className="flex justify-between text-primary/60">
                    <span>MEM_ALLOC</span>
                    <span>{stats.mem}%</span>
                </div>
                <Bar value={stats.mem} color="bg-blue-500" />
            </div>

            <div className="space-y-1">
                <div className="flex justify-between text-primary/60">
                    <span>NET_I/O</span>
                    <span>{stats.net} KB/s</span>
                </div>
                <Bar value={(stats.net / 1000) * 100} color="bg-amber-500" />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-4 pt-2 border-t border-primary/10 opacity-70">
                <div className="bg-primary/5 p-1 text-center">
                    <div className="text-primary/40 tracking-wider">CORE_TEMP</div>
                    <div className="text-primary">{stats.temp}°C</div>
                </div>
                <div className="bg-primary/5 p-1 text-center">
                    <div className="text-primary/40 tracking-wider">UPTIME</div>
                    <div className="text-primary">99.9%</div>
                </div>
            </div>
        </div>
    );
}
