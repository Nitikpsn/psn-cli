import { describe, expect, test } from "bun:test";
import {
  clamp,
  formatCountdown,
  formatMinutes,
  formatStopwatch,
  presetLabel,
  stepPreset,
  TIMER_PRESETS,
} from "./time.ts";

describe("formatStopwatch", () => {
  test("shows minutes, seconds, and centiseconds", () => {
    expect(formatStopwatch(0)).toBe("00:00.00");
    expect(formatStopwatch(1_234)).toBe("00:01.23");
    expect(formatStopwatch(61_230)).toBe("01:01.23");
  });

  test("adds hours after sixty minutes", () => {
    expect(formatStopwatch(3_600_000)).toBe("1:00:00.00");
    expect(formatStopwatch(3_661_234)).toBe("1:01:01.23");
  });

  test("never goes negative", () => {
    expect(formatStopwatch(-500)).toBe("00:00.00");
  });
});

describe("formatCountdown", () => {
  test("rounds up so a fresh timer looks full", () => {
    expect(formatCountdown(59_999)).toBe("01:00");
    expect(formatCountdown(1_500_000)).toBe("25:00");
  });

  test("shows hours for long timers", () => {
    expect(formatCountdown(3_600_000)).toBe("1:00:00");
    expect(formatCountdown(3_661_000)).toBe("1:01:01");
  });

  test("clamps at zero", () => {
    expect(formatCountdown(0)).toBe("00:00");
    expect(formatCountdown(-1_000)).toBe("00:00");
  });
});

describe("formatMinutes", () => {
  test("uses whole minutes and hours", () => {
    expect(formatMinutes(60)).toBe("1 min");
    expect(formatMinutes(1_500)).toBe("25 min");
    expect(formatMinutes(3_600)).toBe("1 hr");
    expect(formatMinutes(10_800)).toBe("3 hr");
  });
});

describe("presetLabel", () => {
  test("labels hour presets compactly", () => {
    expect(presetLabel(25)).toBe("25m");
    expect(presetLabel(60)).toBe("1h");
  });
});

describe("stepPreset", () => {
  test("moves between neighboring presets", () => {
    expect(stepPreset(25 * 60, 1)).toBe(45 * 60);
    expect(stepPreset(25 * 60, -1)).toBe(15 * 60);
  });

  test("stops at the ends", () => {
    expect(stepPreset(TIMER_PRESETS[0]! * 60, -1)).toBe(60);
    expect(stepPreset(TIMER_PRESETS[TIMER_PRESETS.length - 1]! * 60, 1)).toBe(
      3_600,
    );
  });
});

describe("clamp", () => {
  test("keeps values in range", () => {
    expect(clamp(5, 1, 3)).toBe(3);
    expect(clamp(-5, 1, 3)).toBe(1);
    expect(clamp(2, 1, 3)).toBe(2);
  });
});
