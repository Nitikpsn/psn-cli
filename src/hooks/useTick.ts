import { useEffect, useState } from "react";

export function useTick(active: boolean, intervalMs: number): void {
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!active) return;

    const id = setInterval(() => setTick((value) => value + 1), intervalMs);
    return () => clearInterval(id);
  }, [active, intervalMs]);
}
