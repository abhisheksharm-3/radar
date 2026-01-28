import { Input } from "@/components/ui/input"
import { useAircraftData } from "@/features/radar/hooks/useAircraftData"
import { useState } from "react"

export function DataGrid() {
    const [search, setSearch] = useState("")

    // Poll data from a wider area or default point
    const { data, isLoading } = useAircraftData(51.4700, -0.4543, 200)

    const filteredAircraft = data?.ac.filter(ac => {
        if (!search) return true
        const term = search.toLowerCase()
        return (
            ac.hex.toLowerCase().includes(term) ||
            ac.flight?.toLowerCase().includes(term) ||
            ac.r?.toLowerCase().includes(term)
        )
    })

    return (
        <div className="p-8 h-full flex flex-col space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-mono font-bold text-primary">DATA LINK INTERFACE</h2>
                <div className="w-96">
                    <Input
                        placeholder="SEARCH CALLSIGN / HEX / REG"
                        className="bg-card border-primary/50 text-primary font-mono uppercase focus-visible:ring-primary"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="flex-1 overflow-auto bg-card/10">
                <table className="w-full text-left font-mono text-xs relative">
                    <thead className="bg-black text-muted-foreground uppercase text-[10px] tracking-wider sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="p-2 border-b border-border">Hex</th>
                            <th className="p-2 border-b border-border">Callsign</th>
                            <th className="p-2 border-b border-border">Reg</th>
                            <th className="p-2 border-b border-border">Type</th>
                            <th className="p-2 border-b border-border text-right">Alt (ft)</th>
                            <th className="p-2 border-b border-border text-right">Spd (kts)</th>
                            <th className="p-2 border-b border-border text-right">Hdg</th>
                            <th className="p-2 border-b border-border">Squawk</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/10 text-foreground/90">
                        {isLoading ? (
                            <tr><td colSpan={8} className="p-8 text-center animate-pulse text-primary font-mono">SCANNING SECTOR...</td></tr>
                        ) : filteredAircraft?.map(ac => (
                            <tr key={ac.hex} className="hover:bg-primary/20 transition-colors cursor-pointer group border-l-2 border-transparent hover:border-primary">
                                <td className="p-2 font-bold text-primary">{ac.hex}</td>
                                <td className="p-2 group-hover:text-white">{ac.flight?.trim() || "-"}</td>
                                <td className="p-2">{ac.r || "-"}</td>
                                <td className="p-2 opacity-80">{ac.t || "-"}</td>
                                <td className="p-2 text-right font-medium">{ac.alt_baro}</td>
                                <td className="p-2 text-right">{ac.gs}</td>
                                <td className="p-2 text-right text-muted-foreground">{ac.track}°</td>
                                <td className="p-2 font-bold text-amber-500">{ac.squawk || "-"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
