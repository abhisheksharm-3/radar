import type { Aircraft } from '../types'
import { Popup } from 'react-leaflet'

interface RadarPopupProps {
    aircraft: Aircraft;
}

export function RadarPopup({ aircraft }: RadarPopupProps) {
    return (
        <Popup className="radar-popup">
            <div className="relative font-mono text-xs min-w-[220px]">
                {/* Connecting Line Decoration */}
                <div className="absolute -left-3 top-4 w-3 h-[1px] bg-primary/50" />
                <div className="absolute -left-3 top-4 h-[calc(100%-1rem)] w-[1px] bg-primary/20" />

                <div className="bg-black/80 backdrop-blur-md border border-primary/40 p-0 text-primary shadow-[0_0_20px_rgba(0,0,0,0.5)] relative overflow-hidden">
                    {/* Header */}
                    <div className="bg-primary/10 border-b border-primary/40 p-2 flex justify-between items-start relative">
                        <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-primary" />

                        <div>
                            <div className="text-sm font-bold tracking-wider text-white">
                                {aircraft.flight?.trim() || aircraft.r || aircraft.hex}
                            </div>
                            <div className="text-[9px] text-primary/70 uppercase tracking-widest mt-0.5">
                                {aircraft.t || "UNKNOWN TYPE"}
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-[9px] text-muted-foreground">HEX</div>
                            <div className="text-[10px] text-primary/60">{aircraft.hex}</div>
                        </div>
                    </div>

                    {/* Data Grid */}
                    <div className="p-3 grid grid-cols-2 gap-x-4 gap-y-2">
                        <div className="flex flex-col">
                            <span className="text-[9px] text-muted-foreground uppercase tracking-wider">ALTITUDE</span>
                            <span className="text-lg leading-none text-white font-bold">{aircraft.alt_baro}<span className="text-[10px] font-normal text-muted-foreground ml-1">FT</span></span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[9px] text-muted-foreground uppercase tracking-wider">SPEED</span>
                            <span className="text-lg leading-none text-white font-bold">{aircraft.gs}<span className="text-[10px] font-normal text-muted-foreground ml-1">KTS</span></span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[9px] text-muted-foreground uppercase tracking-wider">HEADING</span>
                            <span className="text-sm leading-none text-secondary-foreground">{aircraft.track?.toFixed(0)}°</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[9px] text-muted-foreground uppercase tracking-wider">SQUAWK</span>
                            <span className="text-sm leading-none text-amber-500 font-bold">{aircraft.squawk || 'N/A'}</span>
                        </div>
                    </div>

                    {/* Footer / Operator */}
                    {aircraft.ownOp && (
                        <div className="p-2 border-t border-primary/20 bg-black/40 text-[9px] text-primary/50 uppercase truncate">
                            OP: {aircraft.ownOp}
                        </div>
                    )}

                    {/* Decorative Corner */}
                    <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-primary/60" />
                </div>
            </div>
        </Popup>
    )
}
