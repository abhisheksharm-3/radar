import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

export function HomePage() {
    return (
        <div className="flex flex-col items-center justify-center flex-1 p-10 text-center space-y-12 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />

            <div className="space-y-2 relative z-10">
                <div className="text-xs font-mono text-primary/60 tracking-[0.5em] uppercase animate-pulse">
                    :: SYSTEM READY ::
                </div>
                <h1 className="text-9xl font-display font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-primary/50 uppercase drop-shadow-[0_0_25px_rgba(0,255,65,0.4)]">
                    RADAR
                </h1>
                <p className="text-xl text-primary/80 font-sans tracking-[0.2em] uppercase max-w-3xl mx-auto border-t border-b border-primary/20 py-4 mt-6">
                    Global Aerial Surveillance & Telemetry Network
                </p>
                <div className="text-[10px] text-muted-foreground font-mono mt-2">
                    EST. 2026 // PROJECT: INTERCEPT // AUTH: SECURE
                </div>
            </div>

            <div className="flex gap-8 relative z-10">
                <Button asChild size="lg" className="h-14 px-8 bg-primary text-black hover:bg-white hover:text-black font-display font-bold text-lg uppercase tracking-widest rounded-none border-2 border-primary shadow-[0_0_20px_rgba(0,255,65,0.3)] transition-all">
                    <Link to="/tracking">
                        Initialize System
                    </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-14 px-8 border-primary/50 text-primary hover:bg-primary/10 hover:text-white font-display font-bold text-lg uppercase tracking-widest rounded-none backdrop-blur-sm transition-all">
                    <Link to="/about">
                        Access Archives
                    </Link>
                </Button>
            </div>

            {/* Footer warning */}
            <div className="absolute bottom-10 font-mono text-[10px] text-destructive tracking-widest opacity-80">
                ⚠ RESTRICTED ACCESS // UNAUTHORIZED USE IS PROHIBITED
            </div>
        </div>
    )
}
