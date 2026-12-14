import { describe, expect, test } from "bun:test";
import {
  cpuUsage,
  createSystem,
  formatUptime,
  makeBar,
  mulberry32,
  neofetchLines,
  sparkline,
  tickSystem,
  topProcs,
} from "./larp.ts";

describe("mulberry32", () => {
  test("is deterministic for a seed", () => {
    const first = mulberry32(42);
    const second = mulberry32(42);

    expect([first(), first(), first()]).toEqual([second(), second(), second()]);
  });

  test("stays inside [0, 1)", () => {
    const random = mulberry32(7);

    for (let index = 0; index < 100; index += 1) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe("createSystem", () => {
  test("is deterministic and looks plausible", () => {
    const system = createSystem(1234);

    expect(system).toEqual(createSystem(1234));
    expect(system.cores.length).toBe(6);
    expect(system.memUsed).toBeGreaterThan(0);
    expect(system.diskUsed).toBeGreaterThan(0);
    expect(system.procs.length).toBeGreaterThan(5);
    expect(system.log.length).toBe(14);
    expect(system.uptime).toBeGreaterThan(0);

    for (const core of system.cores) {
      expect(core).toBeGreaterThanOrEqual(0);
      expect(core).toBeLessThanOrEqual(100);
    }
  });
});

describe("tickSystem", () => {
  test("keeps the shape and moves the clock forward", () => {
    const system = createSystem(99);
    const next = tickSystem(system, () => 0.9);

    expect(next.cores.length).toBe(system.cores.length);
    expect(next.procs.length).toBe(system.procs.length);
    expect(next.net.length).toBe(system.net.length);
    expect(next.uptime).toBe(system.uptime + 1.5);
    expect(next.seed).toBe(system.seed);
  });

  test("clamps runaway values", () => {
    const system = createSystem(7);
    const hot = tickSystem(system, () => 1);

    for (const core of hot.cores) {
      expect(core).toBeLessThanOrEqual(100);
      expect(core).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("bars and stats", () => {
  test("makeBar keeps the requested width", () => {
    expect(makeBar(0, 10)).toBe("░".repeat(10));
    expect(makeBar(100, 10)).toBe("█".repeat(10));
    expect(makeBar(150, 10).length).toBe(10);
    expect(makeBar(50, 10)).toBe("█████░░░░░");
  });

  test("cpuUsage averages the cores", () => {
    const system = createSystem(5);
    const average =
      system.cores.reduce((sum, core) => sum + core, 0) / system.cores.length;

    expect(cpuUsage(system)).toBeCloseTo(average);
  });

  test("topProcs sorts by cpu and respects the limit", () => {
    const system = createSystem(5);
    const top = topProcs(system, 4);

    expect(top.length).toBe(4);
    expect(top[0]!.cpu).toBeGreaterThanOrEqual(top[1]!.cpu);
    expect(top[1]!.cpu).toBeGreaterThanOrEqual(top[2]!.cpu);
  });

  test("sparkline matches the window width", () => {
    expect(sparkline([1, 2, 3, 4], 2).length).toBe(2);
  });
});

describe("formatting", () => {
  test("formats uptime", () => {
    expect(formatUptime(30)).toBe("0m");
    expect(formatUptime(3600)).toBe("1h 0m");
    expect(formatUptime(90000)).toBe("1d 1h 0m");
  });

  test("neofetch has the classics", () => {
    const lines = neofetchLines(createSystem(3));
    const labels = lines.map(([label]) => label);

    expect(labels).toContain("OS");
    expect(labels).toContain("Kernel");
    expect(labels).toContain("Uptime");
    expect(lines[0]?.[0]).toBe("user@arch");
  });
});
