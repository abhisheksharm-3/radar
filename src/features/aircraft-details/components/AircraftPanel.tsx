import { X, ExternalLink, MapPin, Building2, Ruler, Radio, Podcast } from "lucide-react"

import { useEnrichedData } from "@/features/radar/hooks/useEnrichedData"
import { useAirportDetails } from "@/features/radar/hooks/useAirportDetails"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface AircraftPanelProps {
    hex?: string | null
    airportIcao?: string | null
    aircraft?: any // Pass the full aircraft object directly
    onClose: () => void
}

const DataCell = ({ label, value, unit, className, highlight = false }: { label: string, value: any, unit?: string, className?: string, highlight?: boolean }) => (
    <div className={cn("flex flex-col p-2 border border-primary/10 bg-primary/5 relative overflow-hidden group hover:border-primary/30 transition-colors", className)}>
        <span className="text-[9px] font-mono text-primary/40 uppercase tracking-widest mb-1 group-hover:text-primary/60">{label}</span>
        <span className={cn("font-mono text-sm truncate relative z-10", highlight ? "text-primary font-bold" : "text-white")}>
            {value !== undefined && value !== null ? value : '-'}
            {value !== undefined && value !== null && unit && <span className="text-[10px] text-primary/40 ml-1">{unit}</span>}
        </span>
        {highlight && <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-primary/10 to-transparent pointer-events-none" />}
    </div>
)

export function AircraftPanel({ hex, airportIcao, aircraft, onClose }: AircraftPanelProps) {
    // AIRCRAFT MODE
    const ac = aircraft; // Use the passed prop
    // We can still use hex for keys/logic if needed, but 'ac' is the source of truth for basic data.

    // Fetch enriched data only if we have a hex/flight
    const { data: enriched } = useEnrichedData(hex || undefined, ac?.flight);

    // AIRPORT MODE
    const { data: airport, isLoading: isAirportLoading } = useAirportDetails(airportIcao || undefined, !!airportIcao);

    if (!hex && !airportIcao) return null;

    return (
        <div className="fixed top-20 right-4 w-96 bottom-8 bg-black/90 backdrop-blur-md border border-primary/20 shadow-[0_0_50px_rgba(0,0,0,0.5)] z-[500] flex flex-col animate-in slide-in-from-right-10 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-primary/20 bg-primary/5">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-8 bg-primary shadow-[0_0_10px_#00ff41]" />
                    <div>
                        <h2 className="text-2xl font-black font-mono tracking-tighter text-white leading-none">
                            {airportIcao ? airportIcao : ac?.flight?.trim() || 'TARGET'}
                        </h2>
                        <div className="text-[10px] font-mono text-primary/60 tracking-[0.2em] uppercase">
                            {airportIcao ? 'STRATEGIC NODE INTEL' : (hex?.toUpperCase() || 'UNKNOWN LINK')}
                        </div>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-primary/40 hover:text-primary hover:bg-primary/10 rounded-none border border-transparent hover:border-primary/30" onClick={onClose}>
                    <X className="h-4 w-4" />
                </Button>
            </div>

            <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
                {/* --- AIRPORT MODE CONTENT --- */}
                {airportIcao ? (
                    airport ? (
                        <div className="p-6 space-y-8 relative">
                            {/* Header Info */}
                            <section className="space-y-4">
                                <div className="text-4xl font-black text-white/10 absolute top-4 right-4 pointer-events-none select-none font-mono">
                                    {airport.iata_code}
                                </div>
                                <div>
                                    <div className="text-primary font-bold text-lg leading-tight">{airport.name}</div>
                                    <div className="text-primary/60 text-xs font-mono mt-1 flex items-center gap-2">
                                        <MapPin className="w-3 h-3" />
                                        {airport.municipality}, {airport.iso_country}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <DataCell label="ELEVATION" value={airport.elevation_ft} unit="ft" />
                                    <DataCell label="GPS CODE" value={airport.gps_code} />
                                    <DataCell label="LATITUDE" value={airport.latitude_deg?.toFixed(4)} />
                                    <DataCell label="LONGITUDE" value={airport.longitude_deg?.toFixed(4)} />
                                </div>
                            </section>

                            {/* Runways */}
                            {airport.runways && airport.runways.length > 0 && (
                                <section>
                                    <h3 className="text-[10px] text-primary/40 uppercase tracking-[0.3em] mb-3 border-b border-primary/10 pb-1 flex items-center gap-2">
                                        <Ruler className="h-3 w-3" /> ACTIVE RUNWAYS
                                    </h3>
                                    <div className="space-y-2">
                                        {airport.runways.map(r => (
                                            <div key={r.id} className="bg-primary/5 border border-primary/10 p-2 flex justify-between items-center group hover:bg-primary/10 transition-colors">
                                                <div className="flex flex-col">
                                                    <span className="text-lg font-bold text-white font-mono">{r.le_ident} / {r.he_ident}</span>
                                                    <span className="text-[9px] text-primary/40">{r.surface}</span>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-primary font-mono">{r.length_ft}<span className="text-[10px] text-primary/40">ft</span></div>
                                                    <div className="text-[9px] text-primary/40">W: {r.width_ft}ft</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Frequencies */}
                            {airport.freqs && airport.freqs.length > 0 && (
                                <section>
                                    <h3 className="text-[10px] text-primary/40 uppercase tracking-[0.3em] mb-3 border-b border-primary/10 pb-1 flex items-center gap-2">
                                        <Radio className="h-3 w-3" /> COMMS NETWORK
                                    </h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        {airport.freqs.map(f => (
                                            <div key={f.id} className="bg-black/40 border border-primary/10 p-2 flex flex-col">
                                                <span className="text-[8px] text-primary/40 uppercase truncate">{f.description}</span>
                                                <span className="text-sm font-mono text-white">{f.frequency_mhz} <span className="text-[8px] text-primary/30">MHz</span></span>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* Navaids */}
                            {airport.navaids && airport.navaids.length > 0 && (
                                <section>
                                    <h3 className="text-[10px] text-primary/40 uppercase tracking-[0.3em] mb-3 border-b border-primary/10 pb-1 flex items-center gap-2">
                                        <Podcast className="h-3 w-3" /> RADIO NAV AIDS
                                    </h3>
                                    <div className="space-y-1">
                                        {airport.navaids.map(n => (
                                            <div key={n.id} className="flex justify-between items-center text-[10px] font-mono border-b border-primary/5 py-1">
                                                <span className="text-white font-bold w-12">{n.ident}</span>
                                                <span className="text-primary/60 truncate flex-1">{n.name} [{n.type}]</span>
                                                <span className="text-primary">{n.frequency_khz} <span className="text-primary/30">kHz</span></span>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            <div className="pt-4 mt-auto">
                                <Button
                                    variant="outline"
                                    className="w-full bg-black/50 border-primary/30 text-primary hover:bg-primary hover:text-black font-mono uppercase tracking-widest text-xs h-10 transition-all shadow-[0_0_15px_rgba(0,255,65,0.1)]"
                                    onClick={() => window.open(airport.home_link || airport.wikipedia_link, '_blank')}
                                >
                                    <ExternalLink className="mr-2 h-3 w-3" />
                                    ACCESS AIRPORT WEBSITE
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="p-8 font-mono text-primary/40 flex flex-col items-center justify-center text-center h-full">
                            {isAirportLoading ? (
                                <>
                                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                                    <span>DECRYPTING SECURE FEED...</span>
                                </>
                            ) : (
                                <>
                                    <div className="text-destructive mb-2">SECURE LINK FAILED</div>
                                    <div className="text-xs">UNABLE TO RETRIEVE NODE INTEL</div>
                                    <div className="text-[10px] mt-4 opacity-50">VERIFY API KEY CONFIGURATION</div>
                                </>
                            )}
                        </div>
                    )
                ) : (
                    // --- AIRCRAFT MODE CONTENT ---
                    ac ? (
                        <div className="p-6 space-y-8 relative">

                            {/* LOGISTICS INTEL (FlightStats Style) */}
                            {(enriched?.response?.flightroute?.origin || enriched?.response?.flightroute?.destination) && (
                                <section className="space-y-4">
                                    <h3 className="text-[10px] text-primary/40 uppercase tracking-[0.3em] mb-3 border-b border-primary/10 pb-1">FLIGHT STATUS</h3>

                                    <div className="grid grid-cols-2 gap-1 bg-primary/5 border border-primary/20">
                                        {/* DEPARTURE */}
                                        <div className="border-r border-primary/20">
                                            <div className="bg-primary/20 p-1 text-center border-b border-primary/20">
                                                <span className="text-[10px] font-bold text-primary tracking-widest uppercase">DEPARTURE</span>
                                            </div>
                                            <div className="p-3 space-y-2">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-white font-mono leading-none">
                                                        {enriched.response.flightroute.origin?.iata_code ?? '---'}
                                                    </div>
                                                    <div className="text-[9px] text-primary/60 truncate max-w-[100px] mx-auto">
                                                        {enriched.response.flightroute.origin?.municipality ?? 'UNKNOWN'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* ARRIVAL */}
                                        <div>
                                            <div className="bg-primary/20 p-1 text-center border-b border-primary/20">
                                                <span className="text-[10px] font-bold text-primary tracking-widest uppercase">ARRIVAL</span>
                                            </div>
                                            <div className="p-3 space-y-2">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-white font-mono leading-none">
                                                        {enriched.response.flightroute.destination?.iata_code ?? '---'}
                                                    </div>
                                                    <div className="text-[9px] text-primary/60 truncate max-w-[100px] mx-auto">
                                                        {enriched.response.flightroute.destination?.municipality ?? 'UNKNOWN'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Route Info */}
                                    {enriched.response.flightroute?.airline && (
                                        <div className="flex items-center justify-between text-[10px] px-2 py-1 bg-black/40 border-l-2 border-primary/50">
                                            <span className="text-primary/40 uppercase">OPERATOR</span>
                                            <span className="text-white truncate max-w-[150px]">{enriched.response.flightroute.airline.name}</span>
                                        </div>
                                    )}
                                </section>
                            )}

                            {/* AIRCRAFT INFO */}
                            {(enriched?.response?.aircraft || ac?.t || ac?.r || ac?.ownOp) && (
                                <section>
                                    <h3 className="text-[10px] text-primary/40 uppercase tracking-[0.3em] mb-3 border-b border-primary/10 pb-1 flex items-center gap-2">
                                        <Building2 className="h-3 w-3" /> AIRCRAFT INTEL
                                    </h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        <DataCell label="OPERATOR" value={enriched?.response?.flightroute?.airline?.name || enriched?.response?.aircraft?.registered_owner || ac?.ownOp} highlight />
                                        <DataCell label="ICAO TYPE" value={enriched?.response?.aircraft?.icao_type || ac?.t} />
                                        <DataCell label="REGISTRATION" value={enriched?.response?.aircraft?.registration || ac?.r} />
                                        <DataCell label="MODEL" value={enriched?.response?.aircraft?.type} className="col-span-2" />
                                    </div>
                                </section>
                            )}

                            {/* PHOTO */}
                            {enriched?.response?.aircraft?.url_photo && (
                                <div className="relative aspect-video w-full rounded-sm overflow-hidden border border-primary/30 group">
                                    <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity z-10" />
                                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-2 z-20">
                                        <span className="text-[9px] text-primary/60 font-mono">VISUAL ID CONFRIMED</span>
                                    </div>
                                    <img
                                        src={enriched.response.aircraft.url_photo}
                                        alt="Aircraft"
                                        className="w-full h-full object-cover filter grayscale sepia-[.5] brightness-75 contrast-125 group-hover:sepia-0 group-hover:grayscale-0 transition-all duration-700"
                                    />
                                    {/* HUD Overlay */}
                                    <div className="absolute top-2 left-2 w-4 h-4 border-l border-t border-primary/50" />
                                    <div className="absolute top-2 right-2 w-4 h-4 border-r border-t border-primary/50" />
                                    <div className="absolute bottom-2 left-2 w-4 h-4 border-l border-b border-primary/50" />
                                    <div className="absolute bottom-2 right-2 w-4 h-4 border-r border-b border-primary/50" />
                                </div>
                            )}

                            {/* LIVE TELEMETRY */}
                            <section>
                                <h3 className="text-[10px] text-primary/40 uppercase tracking-[0.3em] mb-3 border-b border-primary/10 pb-1">LIVE TELEMETRY</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    <DataCell label="ALTITUDE" value={ac?.alt_baro} unit="ft" highlight />
                                    <DataCell label="VELOCITY" value={ac?.gs} unit="kts" highlight />
                                    <DataCell label="VERT RATE" value={ac?.baro_rate} unit="fpm" />

                                    <DataCell label="IAS" value={ac?.ias} unit="kts" />
                                    <DataCell label="TAS" value={ac?.tas} unit="kts" />
                                    <DataCell label="MACH" value={ac?.mach?.toFixed(2)} />

                                    <DataCell label="SQUAWK" value={ac?.squawk} className="col-span-3 tracking-[0.5em] text-center" />
                                </div>
                            </section>

                            {/* PHYSICS & ENV */}
                            <section>
                                <h3 className="text-[10px] text-primary/40 uppercase tracking-[0.3em] mb-3 border-b border-primary/10 pb-1">PHYSICS & ENV</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    <DataCell label="GEOM RATE" value={ac?.geom_rate} unit="fpm" />
                                    <DataCell label="ROLL" value={ac?.roll} unit="°" />
                                    <DataCell label="TRACK RATE" value={ac?.track_rate} unit="°/s" />

                                    <DataCell label="OAT" value={ac?.oat} unit="C" />
                                    <DataCell label="TAT" value={ac?.tat} unit="C" />
                                </div>
                                <div className="grid grid-cols-2 gap-2 mt-2">
                                    <DataCell label="MAG HEADING" value={ac?.mag_heading} unit="°" />
                                    <DataCell label="TRUE HEADING" value={ac?.true_heading} unit="°" />
                                </div>
                            </section>

                            <section>
                                <h3 className="text-[10px] text-primary/40 uppercase tracking-[0.3em] mb-3 border-b border-primary/10 pb-1">AUTOPILOT SYSTEM</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    <DataCell label="MCP ALT" value={ac?.nav_altitude_mcp} unit="ft" />
                                    <DataCell label="QNH" value={ac?.nav_qnh} unit="hPa" />
                                    <DataCell label="NAV HEAD" value={ac?.nav_heading} unit="°" />
                                </div>
                                {ac?.nav_modes && (
                                    <div className="mt-2 text-[9px] font-mono border border-primary/20 p-2 bg-primary/5">
                                        <span className="text-primary/40 block mb-1">ACTIVE MODES</span>
                                        <span className="text-white">{ac.nav_modes.join(' - ')}</span>
                                    </div>
                                )}
                            </section>

                            {/* SOURCE INTEL / INTEGRITY - Restoring full data view */}
                            <section>
                                <h3 className="text-[10px] text-primary/40 uppercase tracking-[0.3em] mb-3 border-b border-primary/10 pb-1">SIGINT & INTEGRITY</h3>
                                <div className="bg-black/40 border border-primary/10 p-3 grid grid-cols-4 gap-y-3 gap-x-2 text-[10px] font-mono opacity-80">
                                    <div className="flex flex-col"><span className="text-primary/40">RSSI</span><span className="text-white">{ac?.rssi ?? '-'} dB</span></div>
                                    <div className="flex flex-col"><span className="text-primary/40">SEEN</span><span className="text-white">{ac?.seen ?? '-'}s</span></div>
                                    <div className="flex flex-col"><span className="text-primary/40">MSGS</span><span className="text-white">{ac?.messages ?? '-'}</span></div>
                                    <div className="flex flex-col"><span className="text-primary/40">VER</span><span className="text-white">{ac?.version ?? '-'}</span></div>

                                    <div className="flex flex-col"><span className="text-primary/40">NIC</span><span className="text-white">{ac?.nic ?? '-'}</span></div>
                                    <div className="flex flex-col"><span className="text-primary/40">RC</span><span className="text-white">{ac?.rc ?? '-'}</span></div>
                                    <div className="flex flex-col"><span className="text-primary/40">SIL</span><span className="text-white">{ac?.sil ?? '-'} ({ac?.sil_type ?? '-'})</span></div>
                                    <div className="flex flex-col"><span className="text-primary/40">NAC_P</span><span className="text-white">{ac?.nac_p ?? '-'}</span></div>
                                    <div className="flex flex-col"><span className="text-primary/40">NAC_V</span><span className="text-white">{ac?.nac_v ?? '-'}</span></div>
                                    <div className="flex flex-col"><span className="text-primary/40">GVA</span><span className="text-white">{ac?.gva ?? '-'}</span></div>
                                    <div className="flex flex-col"><span className="text-primary/40">SDA</span><span className="text-white">{ac?.sda ?? '-'}</span></div>
                                    <div className="flex flex-col text-[9px] col-span-2"><span className="text-primary/40">SOURCE</span><span className="text-primary truncate">{ac?.type ?? 'UNKNOWN'}</span></div>
                                </div>
                            </section>
                        </div>
                    ) : (
                        <div className="p-8 font-mono text-destructive flex-1 flex flex-col items-center justify-center text-center">
                            <span className="text-4xl mb-4 opacity-50 block">⚠</span>
                            <span className="tracking-widest text-xs border-b border-destructive/30 pb-2 mb-2">SIGNAL LOST</span>
                            <span className="text-[10px] opacity-60">TARGET NOT IN RANGE</span>
                        </div>
                    )
                )}
            </div>
        </div>
    )
}
