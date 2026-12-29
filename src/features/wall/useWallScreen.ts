/** Fills the screen and keeps it awake while wall mode is open. */
import { useEffect, useEffectEvent } from "react";

const report = (action: string) => (error: unknown) =>
  console.info(`Browser did not ${action}:`, error);

export function useWallScreen(onExit: () => void): void {
  const exit = useEffectEvent(onExit);

  useEffect(() => {
    const listeners = new AbortController();
    const { signal } = listeners;
    let lock: WakeLockSentinel | undefined;

    const stayAwake = async () => {
      if (document.visibilityState !== "visible" || !("wakeLock" in navigator)) return;
      lock = await navigator.wakeLock.request("screen");
      if (signal.aborted) await lock.release();
    };

    stayAwake().catch(report("keep the screen awake"));
    document.addEventListener(
      "visibilitychange",
      () => stayAwake().catch(report("keep the screen awake")),
      { signal },
    );
    if (navigator.userActivation?.isActive) {
      document.documentElement.requestFullscreen?.().catch(report("go full screen"));
    }
    document.addEventListener(
      "fullscreenchange",
      () => {
        if (!document.fullscreenElement) exit();
      },
      { signal },
    );
    document.addEventListener("keydown", ({ key }) => key === "Escape" && exit(), { signal });

    return () => {
      listeners.abort();
      lock?.release().catch(report("release the screen"));
      if (document.fullscreenElement) document.exitFullscreen().catch(report("leave full screen"));
    };
  }, []);
}
