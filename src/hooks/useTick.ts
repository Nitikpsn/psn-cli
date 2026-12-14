import { useEffect, useState } from "react";

// Re-render on an interval while `active` is true. Values are read from
// Date.now() by the callers, so pausing simply stops the repaint loop.
export function useTick(active: boolean, intervalMs: number): void {
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!active) return;

    const id = setInterval(() => setTick((value) => value + 1), intervalMs);
    return () => clearInterval(id);
  }, [active, intervalMs]);
}
