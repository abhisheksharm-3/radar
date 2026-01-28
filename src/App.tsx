import { BrowserRouter, Routes, Route } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { HomePage } from "@/pages/HomePage"
import { TrackingPage } from "@/pages/TrackingPage"
import { DataPage } from "@/pages/DataPage"
import { AboutPage } from "@/pages/AboutPage"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/tracking" element={<TrackingPage />} />
          <Route path="/data" element={<DataPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<div className="p-20 text-center text-red-500 font-mono text-xl">404 - SECTOR NOT FOUND</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
