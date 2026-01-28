export function LiveFeed() {
    return (
        <div className="hidden lg:block w-72 border-r border-border bg-card p-4 font-mono">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Live Feed</h3>
            <div className="text-xs text-muted-foreground space-y-2">
                {/* Placeholder for feed items */}
                <div className="p-2 border border-border/50 opacity-50">Feed Initializing...</div>
            </div>
        </div>
    )
}
