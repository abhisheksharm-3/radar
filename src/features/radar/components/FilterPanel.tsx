import { useState, useEffect } from "react";
import { Filter, ChevronUp, ChevronDown, Plane, Gauge, Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterState {
    minAlt: number;
    maxAlt: number; // For now keeping it simpler maybe just min? user said Min/Max. Let's do range if possible or just min. User plan said Min/Max.
    minSpeed: number;
    squawk: string;
}

interface FilterPanelProps {
    filters: FilterState;
    onFilterChange: (filters: FilterState) => void;
}

export function FilterPanel({ filters, onFilterChange }: FilterPanelProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [localFilters, setLocalFilters] = useState(filters);

    // Sync local state when props change (reset or external update)
    useEffect(() => {
        setLocalFilters(filters);
    }, [filters]);

    // Debounce or just apply on "Apply"? User plan said "Apply" action which is good for performance.
    const handleApply = () => {
        onFilterChange(localFilters);
        setIsOpen(false);
    };

    const handleClear = () => {
        const reset = { minAlt: 0, maxAlt: 60000, minSpeed: 0, squawk: '' };
        setLocalFilters(reset);
        onFilterChange(reset);
    };

    const activeCount = (filters.minAlt > 0 ? 1 : 0) + (filters.minSpeed > 0 ? 1 : 0) + (filters.squawk ? 1 : 0) + (filters.maxAlt < 60000 ? 1 : 0);

    return (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[400] w-full max-w-2xl px-4 pointer-events-none flex flex-col items-center gap-2">

            {/* Toggle / Status Bar */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "pointer-events-auto backdrop-blur-md border px-6 py-2 rounded-full flex items-center gap-3 transition-all duration-300 group",
                    isOpen ? "bg-black/90 border-primary shadow-[0_0_20px_rgba(0,255,65,0.2)]" : "bg-black/60 border-primary/30 hover:bg-black/80 hover:border-primary/60"
                )}
            >
                <Filter className={cn("w-4 h-4 transition-colors", activeCount > 0 ? "text-primary animate-pulse" : "text-primary/60")} />
                <span className="font-mono text-xs font-bold tracking-[0.2em] text-primary/80 group-hover:text-primary">
                    FILTER_CMD {activeCount > 0 && `[${activeCount} ACTIVE]`}
                </span>
                {isOpen ? <ChevronDown className="w-4 h-4 text-primary/60" /> : <ChevronUp className="w-4 h-4 text-primary/60" />}
            </button>

            {/* Expanded Command Panel */}
            {isOpen && (
                <div className="pointer-events-auto bg-black/90 backdrop-blur-xl border border-primary/20 w-full rounded-lg p-6 shadow-2xl animate-in slide-in-from-bottom-4 duration-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* Altitude Filter */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-primary/60 border-b border-primary/10 pb-2">
                                <Plane className="w-4 h-4" />
                                <span className="text-[10px] font-mono uppercase tracking-widest">Altitude Range</span>
                            </div>
                            <div className="space-y-4 pt-2">
                                <label className="flex flex-col gap-1">
                                    <span className="text-[9px] font-mono text-primary/40">MIN INT: {localFilters.minAlt} ft</span>
                                    <input
                                        type="range"
                                        min="0" max="60000" step="1000"
                                        value={localFilters.minAlt}
                                        onChange={(e) => setLocalFilters({ ...localFilters, minAlt: Number(e.target.value) })}
                                        className="w-full h-1 bg-primary/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(0,255,65,0.5)]"
                                    />
                                </label>
                                <label className="flex flex-col gap-1">
                                    <span className="text-[9px] font-mono text-primary/40">MAX INT: {localFilters.maxAlt} ft</span>
                                    <input
                                        type="range"
                                        min="0" max="60000" step="1000"
                                        value={localFilters.maxAlt}
                                        onChange={(e) => setLocalFilters({ ...localFilters, maxAlt: Number(e.target.value) })}
                                        className="w-full h-1 bg-primary/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(0,255,65,0.5)]"
                                    />
                                </label>
                            </div>
                        </div>

                        {/* Speed Filter */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-primary/60 border-b border-primary/10 pb-2">
                                <Gauge className="w-4 h-4" />
                                <span className="text-[10px] font-mono uppercase tracking-widest">Min Velocity</span>
                            </div>
                            <div className="pt-2">
                                <label className="flex flex-col gap-1">
                                    <span className="text-[9px] font-mono text-primary/40">THRESHOLD: {localFilters.minSpeed} kts</span>
                                    <input
                                        type="range"
                                        min="0" max="600" step="10"
                                        value={localFilters.minSpeed}
                                        onChange={(e) => setLocalFilters({ ...localFilters, minSpeed: Number(e.target.value) })}
                                        className="w-full h-1 bg-primary/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(0,255,65,0.5)]"
                                    />
                                </label>
                                <p className="text-[9px] text-primary/30 mt-2 font-mono leading-tight">
                                    Filter out ground vehicles and low-speed traffic by increasing velocity threshold.
                                </p>
                            </div>
                        </div>

                        {/* Squawk / Search */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-primary/60 border-b border-primary/10 pb-2">
                                <Search className="w-4 h-4" />
                                <span className="text-[10px] font-mono uppercase tracking-widest">Transponder</span>
                            </div>
                            <div className="pt-2">
                                <input
                                    type="text"
                                    placeholder="SQUAWK CODE (e.g. 7700)"
                                    maxLength={4}
                                    value={localFilters.squawk}
                                    onChange={(e) => setLocalFilters({ ...localFilters, squawk: e.target.value.replace(/\D/g, '') })}
                                    className="w-full bg-black/50 border border-primary/30 text-primary font-mono text-lg tracking-[0.5em] px-4 py-2 focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(0,255,65,0.2)] placeholder:text-primary/10 placeholder:tracking-normal text-center uppercase"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-4 mt-8 border-t border-primary/10 pt-4">
                        <button
                            onClick={handleClear}
                            className="px-6 py-2 text-[10px] font-mono uppercase tracking-widest text-primary/40 hover:text-destructive hover:bg-destructive/10 transition-colors border border-transparent hover:border-destructive/20"
                        >
                            Reset Logic
                        </button>
                        <button
                            onClick={handleApply}
                            className="bg-primary hover:bg-primary/90 text-black px-8 py-2 text-xs font-mono font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(0,255,65,0.3)] hover:shadow-[0_0_25px_rgba(0,255,65,0.5)] transition-all"
                        >
                            Execute Filter
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
