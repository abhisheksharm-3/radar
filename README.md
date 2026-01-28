# Radar - Advanced Flight Tracking Interface

A modern, high-performance web application for visualizing real-time air traffic data with a cinematic, data-rich interface.

![Radar Interface](/public/docs/image.png)

## 🚀 Overview

**Radar** is a real-time aircraft tracking system built with React and modern web technologies. It provides a highly interactive map interface that visualizes aircraft positions, altitude, speed, and other telemetry data. Designed with a "sci-fi" / "military" aesthetic, it features a glassmorphic UI, real-time updates, and a dedicated screensaver mode.

## ✨ Features

-   **Real-Time Tracking**: Visualize aircraft moving in real-time on a dark-mode map.
-   **Detailed Aircraft Info**: Click on any aircraft to view detailed telemetry including flight number, altitude, ground speed, vertical rate, and squawk codes.
-   **Trace History**: View the flight path trace for selected aircraft.
-   **Cinematic Screensaver**: A dedicated hands-off mode that cycles through local air traffic, displaying a network monitor and ATC list, perfect for ambient displays.
-   **Weather Overlay**: Optional toggle for weather/cloud layers (requires API key).
-   **Dynamic Filtering**: Filter aircraft by altitude, speed, and squawk codes.
-   **Airport Data**: View and interact with airports on the map.
-   **Responsive Design**: distinct "mobile" and "desktop" experiences, optimizing the UI for different screen sizes.

## 🛠️ Tech Stack

-   **Frontend Framework**: [React 19](https://react.dev/)
-   **Build Tool**: [Vite](https://vitejs.dev/)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **State Management & Data Fetching**: [TanStack Query (React Query)](https://tanstack.com/query/latest)
-   **Maps**: [Leaflet](https://leafletjs.com/) & [React Leaflet](https://react-leaflet.js.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **Icons**: [Lucide React](https://lucide.dev/)
-   **Routing**: [React Router](https://reactrouter.com/)

## 🏁 Getting Started

### Prerequisites

-   Node.js (v18 or higher)
-   npm, yarn, pnpm, or bun

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/abhisheksharm-3/radar.git
    cd radar
    ```

2.  **Install dependencies**
    ```bash
    npm install
    # or
    bun install
    ```

3.  **Environment Setup**
    Create a `.env` file in the root directory (copy from `.env.example` if available) and add your API keys:
    ```env
    VITE_OPENWEATHER_API_KEY=your_openweathermap_api_key
    VITE_AIRPORTDB_API_KEY=your_airportdb_api_key
    ```

### Running the Application

Start the development server:

```bash
npm run dev
# or
bun dev
```

The application will be available at `http://localhost:5173`.

### Building for Production

To build the application for deployment:

```bash
npm run build
```

This will generate the compiled assets in the `dist` directory.

## 📁 Project Structure

-   `src/features/radar`: Core radar functionality (Map, Aircraft markers, Filtering).
-   `src/features/aircraft-details`: Components for displaying detailed aircraft info.
-   `src/features/screensaver`: Screensaver mode components.
-   `src/lib`: Utility functions and API clients.
-   `src/components/ui`: Reusable UI components.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
