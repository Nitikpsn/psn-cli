import { describe, expect, test } from "bun:test";
import {
  candleChart,
  createMarket,
  formatCompact,
  formatPct,
  marketStats,
  mulberry32,
  sparkline,
  stepMarket,
  volumeBars,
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

describe("createMarket", () => {
  test("is deterministic and produces valid candles", () => {
    const market = createMarket(1234, 20);

    expect(market.candles.length).toBe(20);
    expect(createMarket(1234, 20)).toEqual(market);

    for (const candle of market.candles) {
      expect(candle.high).toBeGreaterThanOrEqual(Math.max(candle.open, candle.close));
      expect(candle.low).toBeLessThanOrEqual(Math.min(candle.open, candle.close));
      expect(candle.low).toBeGreaterThan(0);
      expect(candle.volume).toBeGreaterThan(0);
    }
  });
});

describe("stepMarket", () => {
  test("keeps the series length and advances the last close", () => {
    const market = createMarket(99, 12);
    const stepped = stepMarket(market, () => 0.9);

    expect(stepped.candles.length).toBe(12);
    expect(stepped.candles[0]).toEqual(market.candles[1]!);
    expect(stepped.candles[11]!.open).toBe(market.candles[11]!.close);
  });
});

describe("charts", () => {
  test("candleChart fits the requested grid", () => {
    const market = createMarket(5, 30);
    const rows = candleChart(market.candles, 16, 8);

    expect(rows.length).toBe(8);
    for (const row of rows) {
      expect(row.length).toBe(16);
      expect(row).toMatch(/^[ │█─]+$/);
    }
  });

  test("volumeBars and sparkline match the window width", () => {
    const market = createMarket(5, 30);

    expect(volumeBars(market.candles, 12).length).toBe(12);
    expect(sparkline([1, 2, 3, 4], 2).length).toBe(2);
  });
});

describe("marketStats", () => {
  test("summarises the window", () => {
    const stats = marketStats(createMarket(2026, 24), 10);

    expect(stats.last).toBeGreaterThan(0);
    expect(stats.high).toBeGreaterThanOrEqual(stats.last);
    expect(stats.low).toBeLessThanOrEqual(stats.last);
    expect(stats.drawdownPct).toBeLessThanOrEqual(0);
    expect(stats.volume).toBeGreaterThan(0);
    expect(stats.spark.length).toBe(10);
  });
});

describe("formatting", () => {
  test("formats percentages with a sign", () => {
    expect(formatPct(1.234)).toBe("+1.23%");
    expect(formatPct(-0.5)).toBe("-0.50%");
    expect(formatPct(0)).toBe("0.00%");
  });

  test("compacts large numbers", () => {
    expect(formatCompact(999)).toBe("999");
    expect(formatCompact(1500)).toBe("1.5K");
    expect(formatCompact(2_400_000)).toBe("2.40M");
  });
});
