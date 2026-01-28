import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"

const navItems = [
    { name: "Home", href: "/" },
    { name: "Tracking", href: "/tracking" },
    { name: "Data", href: "/data" },
    { name: "About", href: "/about" },
]

export function Navbar() {
    const location = useLocation()
    const [time, setTime] = useState(new Date())

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000)
        return () => clearInterval(timer)
    }, [])

    return (
        <nav className="border-b border-primary/20 bg-card/80 backdrop-blur-md px-4 py-2 flex items-center justify-between sticky top-0 z-50">
            <div className="flex items-center gap-6">
                {/* Logo Area */}
                <div className="flex items-center gap-3 group cursor-pointer">
                    <div className="h-6 w-6 border border-primary/50 relative flex items-center justify-center bg-black/50 group-hover:border-primary transition-colors">
                        <div className="absolute inset-0 border border-primary opacity-20 animate-ping" />
                        <div className="h-1.5 w-1.5 bg-primary rounded-none shadow-[0_0_10px_#00ff41]" />
                    </div>
                    <div className="flex flex-col leading-none">
                        <span className="text-primary font-display text-xl font-black tracking-[0.2em] uppercase drop-shadow-[0_0_5px_rgba(0,255,65,0.8)]">
                            RADAR
                        </span>
                        <span className="text-[9px] text-primary/50 font-sans tracking-[0.5em]">
                            V2.0 // INTERCEPT
                        </span>
                    </div>
                </div>

                {/* Vertical Divider */}
                <div className="hidden md:block h-6 w-[1px] bg-primary/20" />

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            to={item.href}
                            className={cn(
                                "px-3 py-1 text-xs font-mono uppercase tracking-wider transition-all border border-transparent hover:border-primary/30 hover:bg-primary/5 hover:text-primary",
                                location.pathname === item.href
                                    ? "text-primary border-primary/50 bg-primary/10 shadow-[0_0_10px_rgba(0,255,65,0.1)]"
                                    : "text-muted-foreground"
                            )}
                        >
                            [{item.name}]
                        </Link>
                    ))}
                </div>
            </div>

            <div className="flex items-center gap-4">
                {/* UTC Clock */}
                <div className="hidden sm:flex flex-col items-end leading-none text-right">
                    <span className="text-primary font-mono text-xs font-bold tracking-widest">
                        {time.toISOString().split('T')[1].split('.')[0]} <span className="text-[10px] opacity-50">UTC</span>
                    </span>
                    <span className="text-[9px] text-primary/50 font-mono tracking-widest uppercase">
                        {time.toISOString().split('T')[0]}
                    </span>
                </div>

                {/* Mobile Menu Placeholder */}
                <div className="md:hidden text-primary text-xs border border-primary/30 px-2 py-1">
                    MENU
                </div>
            </div>
        </nav>
    )
}
