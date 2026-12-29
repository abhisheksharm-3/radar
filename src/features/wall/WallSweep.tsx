/** The turning radar beam over the wall display's map, and the way out. */
import { useWallScreen } from "./useWallScreen.ts";

export function WallSweep({ onExit }: { onExit: () => void }) {
  useWallScreen(onExit);
  return (
    <>
      <div className="pointer-events-none absolute top-1/2 left-1/2 size-[150vmax] -translate-1/2">
        <div className="size-full animate-sweep rounded-full bg-[conic-gradient(transparent_80%,var(--color-phosphor))] opacity-15" />
      </div>
      <button type="button" className="control absolute top-4 right-4" onClick={onExit}>
        Exit
      </button>
    </>
  );
}
