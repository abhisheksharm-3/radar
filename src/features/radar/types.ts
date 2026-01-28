export interface Aircraft {
    hex: string;
    type: string;
    flight?: string;
    r?: string;
    t?: string;
    desc?: string;
    alt_baro?: number | "ground";
    alt_geom?: number;
    gs?: number;
    ias?: number;
    tas?: number;
    mach?: number;
    oat?: number;
    tat?: number;
    track?: number;
    track_rate?: number;
    roll?: number;
    mag_heading?: number;
    true_heading?: number;
    baro_rate?: number;
    geom_rate?: number;
    squawk?: string;
    emergency?: string;
    category?: string;
    nav_qnh?: number;
    nav_altitude_mcp?: number;
    nav_heading?: number;
    nav_modes?: string[];
    lat?: number;
    lon?: number;
    nic?: number;
    rc?: number;
    seen_pos?: number;
    version?: number;
    nic_baro?: number;
    nac_p?: number;
    nac_v?: number;
    sil?: number;
    sil_type?: string;
    gva?: number;
    sda?: number;
    alert?: number;
    spi?: number;
    mlat?: string[];
    tisb?: string[];
    messages?: number;
    seen?: number;
    rssi?: number;
    ownOp?: string;
    lastPosition?: {
        lat: number;
        lon: number;
        nic: number;
        rc: number;
        seen_pos: number;
    };
}

export interface AircraftResponse {
    ac: Aircraft[];
    msg: string;
    now: number;
    total: number;
    ctime: number;
    ptime: number;
}

export interface TraceData {
    trace: Array<[number, number, number]>;
}
