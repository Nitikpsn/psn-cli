import { useEffect, useState } from "react";
import {
  clamp,
  DEFAULT_TIMER_MINUTES,
  MAX_TIMER_MINUTES,
  MIN_TIMER_MINUTES,
  stepPreset,
} from "../time.ts";
import { useTick } from "./useTick.ts";

export interface TimerApi {
  durationSec: number;
  remainingMs: number;
  running: boolean;
  finished: boolean;
  toggle: () => void;
  reset: () => void;
  setDuration: (seconds: number) => void;
  stepPreset: (direction: 1 | -1) => void;
  adjustMinutes: (delta: number) => void;
}

const DEFAULT_DURATION = DEFAULT_TIMER_MINUTES * 60;

function normalizeDuration(seconds: number): number {
  const minutes = clamp(
    Math.round(seconds / 60),
    MIN_TIMER_MINUTES,
    MAX_TIMER_MINUTES,
  );
  return minutes * 60;
}

// Lives in App so a running countdown survives page changes.
export function useTimer(active = true): TimerApi {
  const [durationSec, setDurationSec] = useState(DEFAULT_DURATION);
  const [remainingMs, setRemainingMs] = useState(DEFAULT_DURATION * 1000);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const running = endAt !== null;
  useTick(running && active, 200);

  // Reading the clock during render keeps the display in sync the instant a
  // timer starts, even if the last tick was minutes ago.
  const liveRemaining =
    endAt !== null ? Math.max(0, endAt - Date.now()) : remainingMs;

  useEffect(() => {
    if (endAt === null || Date.now() < endAt) return;

    setEndAt(null);
    setRemainingMs(0);
    setFinished(true);
  }, [endAt, running, liveRemaining]);

  const toggle = () => {
    if (endAt !== null) {
      const left = Math.max(0, endAt - Date.now());
      setEndAt(null);
      setRemainingMs(left);
      if (left === 0) setFinished(true);
      return;
    }

    if (finished || remainingMs <= 0) {
      const fresh = durationSec * 1000;
      setRemainingMs(fresh);
      setFinished(false);
      setEndAt(Date.now() + fresh);
      return;
    }

    setFinished(false);
    setEndAt(Date.now() + remainingMs);
  };

  const reset = () => {
    setEndAt(null);
    setFinished(false);
    setRemainingMs(durationSec * 1000);
  };

  const setDuration = (seconds: number) => {
    if (endAt !== null) return;

    const next = normalizeDuration(seconds);
    setDurationSec(next);
    setRemainingMs(next * 1000);
    setFinished(false);
  };

  const changePreset = (direction: 1 | -1) => {
    if (endAt !== null) return;
    setDuration(stepPreset(durationSec, direction));
  };

  const adjustMinutes = (delta: number) => {
    if (endAt !== null) return;
    setDuration(durationSec + delta * 60);
  };

  return {
    durationSec,
    remainingMs: liveRemaining,
    running,
    finished,
    toggle,
    reset,
    setDuration,
    stepPreset: changePreset,
    adjustMinutes,
  };
}
