export function AboutPage() {
    return (
        <div className="flex-1 flex flex-col items-center justify-center p-10 max-w-3xl mx-auto w-full">
            <div className="w-full bg-black/40 border border-primary/30 p-8 shadow-[0_0_30px_rgba(0,255,65,0.1)] relative overflow-hidden backdrop-blur-sm">

                {/* Decorative Header */}
                <div className="absolute top-0 left-0 w-full h-[2px] bg-primary/50" />
                <div className="absolute top-4 right-4 text-[9px] font-mono text-destructive border border-destructive px-1 uppercase tracking-widest animate-pulse">
                    Classified // Eyes Only
                </div>

                <h1 className="text-4xl font-display font-bold text-white mb-8 tracking-widest uppercase border-b border-primary/20 pb-4">
                    Mission Briefing
                </h1>

                <div className="space-y-6 text-sm font-sans text-primary/80 leading-relaxed">
                    <div className="grid grid-cols-[100px_1fr] gap-4 border-b border-primary/10 pb-4">
                        <span className="text-primary/40 uppercase tracking-widest text-[10px] pt-1">Objective</span>
                        <p>
                            RADAR is a high-fidelity aerial surveillance interface designed to interpret and visualize ADS-B telemetry data in real-time. The system provides granular tracking of airborne assets with military-grade precision.
                        </p>
                    </div>

                    <div className="grid grid-cols-[100px_1fr] gap-4 border-b border-primary/10 pb-4">
                        <span className="text-primary/40 uppercase tracking-widest text-[10px] pt-1">Developer</span>
                        <div>
                            <p>ABHISHEK SHARMA</p>
                            <a href="https://abhisheksan.com" target="_blank" rel="noreferrer" className="text-xs text-primary underline underline-offset-4 hover:text-white transition-colors">
                                ACCESS PERSONNEL FILE
                            </a>
                        </div>
                    </div>

                    <div className="grid grid-cols-[100px_1fr] gap-4 border-b border-primary/10 pb-4">
                        <span className="text-primary/40 uppercase tracking-widest text-[10px] pt-1">Intel Source</span>
                        <p>
                            Primary telemetry feed intercepted from <span className="text-white font-bold">AIRPLANES.LIVE</span> API nodes.
                        </p>
                    </div>

                    <div className="grid grid-cols-[100px_1fr] gap-4">
                        <span className="text-primary/40 uppercase tracking-widest text-[10px] pt-1">Sys. Ver</span>
                        <p className="font-mono text-xs">
                            RADAR-OS // BUILD 2.0.0 // CODENAME: INTERCEPT
                        </p>
                    </div>
                </div>

                {/* Decorative Footer */}
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary/50" />
            </div>

            <div className="mt-8 font-mono text-[9px] text-muted-foreground uppercase tracking-[0.5em] opacity-50">
                End of Transmission
            </div>
        </div>
    )
}
