import { ScrollArea } from "@/components/ui/scroll-area";
import type { Aircraft } from "@/features/radar/types";

export function AtcList({ aircraft }: { aircraft: Aircraft[] }) {
    // Sort by altitude (descending)
    const sorted = [...aircraft].sort((a, b) => (Number(b.alt_baro) || 0) - (Number(a.alt_baro) || 0));

    return (
        <div className="mt-8 flex-1 overflow-hidden flex flex-col min-h-0 relative">
            {/* Decorative Corner */}
            <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-primary/30" />

            <h3 className="text-primary/70 font-mono text-[10px] uppercase tracking-widest border-b border-primary/20 pb-2 mb-2 flex justify-between items-center bg-black/20">
                <span className="pl-2">LOCAL AIR TRAFFIC</span>
                <span className="bg-primary/20 px-1 text-primary">{aircraft.length} TGT</span>
            </h3>

            <ScrollArea className="flex-1 h-full pr-2 text-xs font-mono">
                <table className="w-full text-left border-collapse">
                    <thead className="text-muted-foreground sticky top-0 bg-black/80 backdrop-blur z-10 border-b border-white/10">
                        <tr>
                            <th className="pb-2 font-normal pl-2 text-[10px] tracking-wider">ID</th>
                            <th className="pb-2 font-normal text-right text-[10px] tracking-wider">ALT</th>
                            <th className="pb-2 font-normal text-right text-[10px] tracking-wider">SPD</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-primary/5">
                        {sorted.map((ac) => (
                            <tr key={ac.hex} className="group hover:bg-primary/10 transition-colors cursor-crosshair">
                                <td className="py-1.5 pl-2 font-bold text-white group-hover:text-primary transition-colors">
                                    <div className="flex items-center gap-2">
                                        <div className="w-1 h-1 bg-primary/20 rounded-full group-hover:bg-primary" />
                                        {ac.flight?.trim() || ac.r || ac.hex}
                                        {ac.emergency && ac.emergency !== 'none' && <span className="text-red-500 animate-pulse text-[10px]">⚠</span>}
                                    </div>
                                    <div className="text-[9px] text-muted-foreground font-normal pl-3 opacity-60">{ac.t}</div>
                                </td>
                                <td className="py-1.5 text-right tabular-nums text-primary/80 group-hover:text-white">
                                    {typeof ac.alt_baro === 'number' ? (ac.alt_baro / 100).toFixed(0) : ac.alt_baro === 'ground' ? 'GND' : '-'}
                                </td>
                                <td className="py-1.5 text-right tabular-nums text-muted-foreground group-hover:text-primary/70">
                                    {ac.gs?.toFixed(0) || '-'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </ScrollArea>
        </div>
    );
}
