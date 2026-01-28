export const API_BASE_URL = 'https://api.airplanes.live/v2';

export async function fetchJson<T>(endpoint: string): Promise<T> {
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`API Error: ${res.statusText}`);
    return res.json();
}
