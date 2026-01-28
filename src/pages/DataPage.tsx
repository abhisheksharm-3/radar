import { DataGrid } from "@/features/datagrid/components/DataGrid"

export function DataPage() {
    return (
        <div className="h-full bg-background relative overflow-hidden flex flex-col p-6">
            {/* Background decoration */}
            <div className="absolute inset-0 pointer-events-none opacity-10 bg-[radial-gradient(#00ff00_1px,transparent_1px)] [background-size:20px_20px]" />

            <div className="flex-1 border border-primary/30 bg-black/40 backdrop-blur-sm relative flex flex-col overflow-hidden shadow-[0_0_30px_rgba(0,255,65,0.05)]">
                {/* Header */}
                <div className="bg-primary/5 border-b border-primary/20 p-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="h-3 w-3 bg-primary animate-pulse" />
                        <h1 className="text-xl font-display font-bold text-primary tracking-widest uppercase">
                            SYSTEM DATABASE
                        </h1>
                    </div>
                    <div className="text-[10px] font-mono text-primary/60 tracking-[0.2em]">
                        ACCESS LEVEL: GRANTED // MODE: READ-ONLY
                    </div>
                </div>

                {/* Grid Container */}
                <div className="flex-1 relative overflow-hidden p-0">
                    <DataGrid />
                </div>
            </div>
        </div>
    )
}
