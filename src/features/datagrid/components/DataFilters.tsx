import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface DataFiltersProps {
    search: string
    setSearch: (value: string) => void
    filters: {
        minAlt: string
        maxAlt: string
        squawk: string
    }
    setFilters: (filters: any) => void
}

export function DataFilters({ search, setSearch, filters, setFilters }: DataFiltersProps) {
    const handleReset = () => {
        setSearch("")
        setFilters({ minAlt: "", maxAlt: "", squawk: "" })
    }

    return (
        <div className="flex flex-col md:flex-row gap-4 p-4 bg-card border-b border-border">
            <div className="flex-1 max-w-sm">
                <Input
                    placeholder="SEARCH CALLSIGN / HEX / REG"
                    className="bg-background border-input font-mono uppercase"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
            <div className="flex gap-2">
                <Input
                    placeholder="MIN ALT"
                    type="number"
                    className="w-24 bg-background border-input font-mono"
                    value={filters.minAlt}
                    onChange={(e) => setFilters({ ...filters, minAlt: e.target.value })}
                />
                <Input
                    placeholder="MAX ALT"
                    type="number"
                    className="w-24 bg-background border-input font-mono"
                    value={filters.maxAlt}
                    onChange={(e) => setFilters({ ...filters, maxAlt: e.target.value })}
                />
                <Input
                    placeholder="SQUAWK"
                    className="w-24 bg-background border-input font-mono"
                    value={filters.squawk}
                    onChange={(e) => setFilters({ ...filters, squawk: e.target.value })}
                />
                <Button variant="outline" size="icon" onClick={handleReset} title="Reset Filters">
                    <X className="h-4 w-4" />
                </Button>
            </div>
        </div>
    )
}
