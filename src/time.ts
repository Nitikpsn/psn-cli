// Timer presets, in minutes, matching the 1-8 shortcut keys.
export const TIMER_PRESETS = [1, 3, 5, 10, 15, 25, 45, 60] as const;

export const MIN_TIMER_MINUTES = 1;
export const MAX_TIMER_MINUTES = 180;
export const DEFAULT_TIMER_MINUTES = 25;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function pad2(value: number): string {
  return String(Math.abs(Math.trunc(value))).padStart(2, "0");
}


export function formatStopwatch(ms: number): string {
  const totalCentis = Math.max(0, Math.floor(ms / 10));
  const centis = totalCentis % 100;
  const totalSeconds = Math.floor(totalCentis / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);

  const clock =
    hours > 0
      ? `${hours}:${pad2(minutes)}:${pad2(seconds)}`
      : `${pad2(minutes)}:${pad2(seconds)}`;

  return `${clock}.${pad2(centis)}`;
}


export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);

  return hours > 0
    ? `${hours}:${pad2(minutes)}:${pad2(seconds)}`
    : `${pad2(minutes)}:${pad2(seconds)}`;
}

export function formatMinutes(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes >= 60 && minutes % 60 === 0) {
    return `${minutes / 60} hr`;
  }
  return `${minutes} min`;
}

export function presetLabel(minutes: number): string {
  return minutes >= 60 && minutes % 60 === 0
    ? `${minutes / 60}h`
    : `${minutes}m`;
}

// Move to the next preset from wherever the duration currently sits.
export function stepPreset(currentSeconds: number, direction: 1 | -1): number {
  const minutes = Math.round(currentSeconds / 60);

  let index = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let i = 0; i < TIMER_PRESETS.length; i++) {
    const distance = Math.abs(TIMER_PRESETS[i]! - minutes);
    if (distance < bestDistance) {
      bestDistance = distance;
      index = i;
    }
  }

  const nextIndex = clamp(index + direction, 0, TIMER_PRESETS.length - 1);
  return TIMER_PRESETS[nextIndex]! * 60;
}
