import { useEffect, useState } from "react";
import { createSystem, tickSystem, type System } from "../larp.ts";

const TICK_MS = 700;

export interface LarpApi {
  system: System;
  running: boolean;
  toggle: () => void;
  reset: () => void;
}

// sits in App so the fake system keeps "running" while you browse
export function useLarp(active: boolean): LarpApi {
  const [system, setSystem] = useState(() => createSystem());
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!active || !running) return;

    const id = setInterval(() => {
      setSystem((current) => tickSystem(current));
    }, TICK_MS);

    return () => clearInterval(id);
  }, [active, running]);

  return {
    system,
    running,
    toggle: () => setRunning((value) => !value),
    reset: () => setSystem(createSystem(Math.floor(Math.random() * 1_000_000))),
  };
}
