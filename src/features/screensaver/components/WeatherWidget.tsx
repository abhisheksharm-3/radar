import { fetchJson } from "@/lib/api-client";
import { useQuery } from "@tanstack/react-query";
import { Droplets, Sun, Wind } from "lucide-react";

// You should add VITE_OPENWEATHER_API_KEY to your .env
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

interface WeatherData {
    main: { temp: number; humidity: number };
    wind: { speed: number; deg: number };
    weather: { main: string; description: string }[];
    name: string;
}

const getWeather = async (lat: number, lon: number) => {
    if (!API_KEY) return null;
    return fetchJson<WeatherData>(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`);
};

export function WeatherWidget({ lat, lon }: { lat: number; lon: number }) {
    const { data: weather, isError } = useQuery({
        queryKey: ['weather', lat, lon],
        queryFn: () => getWeather(lat, lon),
        enabled: !!API_KEY && !!lat && !!lon,
        refetchInterval: 600000, // 10 mins
    });

    if (!API_KEY) return <div className="text-xs text-muted-foreground mt-4">No Weather API Key</div>;
    if (isError || !weather) return null;

    return (
        <div className="mt-8 space-y-4 font-mono relative">
            <div className="flex items-center gap-4">
                <Sun className="h-8 w-8 text-amber-500 animate-pulse" />
                <div>
                    <div className="text-3xl font-bold text-white tracking-tighter">{Math.round(weather.main.temp)}°C</div>
                    <div className="text-xs text-primary/60 uppercase tracking-widest">{weather.weather[0]?.description}</div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="flex items-center gap-2 p-2 bg-primary/5 border border-primary/10">
                    <Wind className="h-4 w-4 text-primary" />
                    <span className="text-primary/80">{weather.wind.speed} m/s</span>
                </div>
                <div className="flex items-center gap-2 p-2 bg-blue-500/5 border border-blue-500/10">
                    <Droplets className="h-4 w-4 text-blue-400" />
                    <span className="text-blue-200/80">{weather.main.humidity}%</span>
                </div>
            </div>
            <div className="text-[10px] text-primary/40 uppercase tracking-[0.2em] mt-2 border-t border-primary/10 pt-2">{weather.name} STATION</div>
        </div>
    );
}
