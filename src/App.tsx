/** Routes. Each page is a separate download. */
import { lazy } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router";
import { Shell } from "./components/Shell.tsx";
import { FeedProvider } from "./features/aircraft/FeedContext.tsx";
import { ViewProvider } from "./features/view/ViewContext.tsx";

const HomePage = lazy(() => import("./pages/HomePage.tsx"));
const TrackingPage = lazy(() => import("./pages/TrackingPage.tsx"));
const DataPage = lazy(() => import("./pages/DataPage.tsx"));
const AboutPage = lazy(() => import("./pages/AboutPage.tsx"));

function NotFound() {
  return (
    <div className="space-y-4 p-6">
      <title>Not found - Radar</title>
      <h1 className="font-display text-title text-bright">Nothing at this address</h1>
      <Link to="/" className="control">
        Go to the scope
      </Link>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ViewProvider>
        <FeedProvider>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<HomePage />} />
              <Route path="tracking" element={<TrackingPage />} />
              <Route path="data" element={<DataPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </FeedProvider>
      </ViewProvider>
    </BrowserRouter>
  );
}
