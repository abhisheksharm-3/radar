/** The frame around every page: name, navigation, UTC clock and feed status. */
import { Suspense } from "react";
import { NavLink, Outlet, useLocation, useSearchParams } from "react-router";
import { utcTime } from "../lib/format.ts";
import { useNow } from "../lib/hooks.ts";
import { ErrorBoundary } from "./ErrorBoundary.tsx";
import { StatusBar } from "./StatusBar.tsx";

const LINKS = [
  { to: "/tracking", name: "Map" },
  { to: "/data", name: "Data" },
  { to: "/about", name: "About" },
];

function Clock() {
  return (
    <span className="label hidden text-dim tabular-nums sm:inline">{utcTime(useNow())} UTC</span>
  );
}

function Header() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b bg-panel px-4 sm:gap-6">
      <NavLink to="/" className="font-display text-title text-phosphor">
        RADAR
      </NavLink>
      <nav aria-label="Pages" className="flex h-full grow justify-end sm:justify-start">
        {LINKS.map(({ to, name }) => (
          <NavLink
            key={to}
            to={to}
            className="label flex h-full items-center border-b-2 border-transparent px-3 hover:text-phosphor aria-[current=page]:border-phosphor aria-[current=page]:text-phosphor"
          >
            {name}
          </NavLink>
        ))}
      </nav>
      <Clock />
    </header>
  );
}

export function Shell() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const isWall = pathname === "/tracking" && params.has("wall");
  return (
    <div className="flex h-dvh flex-col">
      {!isWall && <Header />}
      <main className="relative min-h-0 grow overflow-y-auto">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<p className="label p-6 text-dim">Loading</p>}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      {!isWall && pathname !== "/about" && <StatusBar />}
    </div>
  );
}
