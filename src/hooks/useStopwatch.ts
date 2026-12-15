import { useState } from "react";
import { useTick } from "./useTick.ts";

export interface Lap {
  index: number;
  splitMs: number;
  totalMs: number;
}

export interface StopwatchApi {
  elapsedMs: number;
  laps: Lap[];
  running: boolean;
  toggle: () => void;
  lap: () => void;
  reset: () => void;
}

export function useStopwatch(active = true): StopwatchApi {
  const [accumulatedMs, setAccumulatedMs] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [laps, setLaps] = useState<Lap[]>([]);

  const running = startedAt !== null;
  useTick(running && active, 50);

  const elapsedMs =
    startedAt !== null
      ? accumulatedMs + (Date.now() - startedAt)
      : accumulatedMs;

  const toggle = () => {
    if (startedAt !== null) {
      setAccumulatedMs(accumulatedMs + (Date.now() - startedAt));
      setStartedAt(null);
      return;
    }

    setStartedAt(Date.now());
  };

  const lap = () => {
    if (startedAt === null) return;

    const total = accumulatedMs + (Date.now() - startedAt);

    setLaps((current) => {
      const previous = current[current.length - 1]?.totalMs ?? 0;

      return [
        ...current,
        {
          index: current.length + 1,
          splitMs: total - previous,
          totalMs: total,
        },
      ];
    });
  };

  const reset = () => {
    setStartedAt(null);
    setAccumulatedMs(0);
    setLaps([]);
  };

  return { elapsedMs, laps, running, toggle, lap, reset };
}
