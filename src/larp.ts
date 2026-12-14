// A fake trading desk: everything here is simulated, but the math and the
// charts are real so the dashboard looks convincing.

export interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Market {
  seed: number;
  candles: Candle[];
}

export const LARP_SYMBOL = "PSN";

const SPARK_BLOCKS = "▁▂▃▄▅▆▇█";

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mixSeed(...parts: number[]): number {
  let hash = 2166136261;

  for (const part of parts) {
    hash ^= part;
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function nextCandle(prevClose: number, random: () => number): Candle {
  const drift = 0.0002 + (random() - 0.5) * 0.009;
  const open = prevClose;
  const close = Math.max(1, open * (1 + drift));
  const spread = Math.abs(close - open) + open * (0.0012 + random() * 0.0035);
  const high = Math.max(open, close) + spread * random();
  const low = Math.max(1, Math.min(open, close) - spread * random());
  const volume = Math.round(
    600 + random() * 3800 + Math.abs(close - open) * 42000,
  );

  return { open, high, low, close, volume };
}

export function createMarket(seed = 20261214, length = 96): Market {
  const random = mulberry32(seed);
  const candles: Candle[] = [];
  let close = 128.4;

  for (let index = 0; index < length; index += 1) {
    const candle = nextCandle(close, random);
    candles.push(candle);
    close = candle.close;
  }

  return { seed, candles };
}

// Roll the window forward one candle, keeping the series length stable.
export function stepMarket(
  market: Market,
  random: () => number = Math.random,
): Market {
  const last = market.candles[market.candles.length - 1];

  if (!last) return market;

  const candle = nextCandle(last.close, random);
  return { ...market, candles: [...market.candles.slice(1), candle] };
}

export function candleCloses(candles: Candle[]): number[] {
  return candles.map((candle) => candle.close);
}

export function sparkline(values: number[], width: number): string {
  const slice = values.slice(-Math.max(1, width));

  if (slice.length === 0) return "";

  const min = Math.min(...slice);
  const max = Math.max(...slice);
  const range = max - min || 1;

  return slice
    .map((value) => {
      const level = Math.round(((value - min) / range) * (SPARK_BLOCKS.length - 1));
      return SPARK_BLOCKS[Math.max(0, Math.min(SPARK_BLOCKS.length - 1, level))];
    })
    .join("");
}

// Render candlesticks into a fixed grid of text rows. One column per candle,
// wicks as │ and bodies as █, doji as ─.
export function candleChart(
  candles: Candle[],
  width: number,
  height: number,
): string[] {
  const rows = Array.from({ length: Math.max(1, height) }, () =>
    Array.from({ length: Math.max(1, width) }, () => " "),
  );
  const rowCount = rows.length;
  const slice = candles.slice(-Math.max(1, width));

  if (slice.length === 0) return rows.map((row) => row.join(""));

  const high = Math.max(...slice.map((candle) => candle.high));
  const low = Math.min(...slice.map((candle) => candle.low));
  const range = high - low || 1;

  const yOf = (value: number) =>
    Math.max(
      0,
      Math.min(rowCount - 1, Math.round(((high - value) / range) * (rowCount - 1))),
    );

  slice.forEach((candle, x) => {
    const row = rows[0];
    if (!row) return;

    const top = yOf(Math.max(candle.open, candle.close));
    const bottom = yOf(Math.min(candle.open, candle.close));

    for (let y = yOf(candle.high); y <= yOf(candle.low); y += 1) {
      const line = rows[y];
      if (line) line[x] = "│";
    }

    for (let y = top; y <= bottom; y += 1) {
      const line = rows[y];
      if (line) line[x] = "█";
    }

    if (top === bottom) {
      const line = rows[top];
      if (line) line[x] = "─";
    }
  });

  return rows.map((row) => row.join(""));
}

export function volumeBars(candles: Candle[], width: number): string {
  const slice = candles.slice(-Math.max(1, width));

  if (slice.length === 0) return "";

  const max = Math.max(...slice.map((candle) => candle.volume)) || 1;

  return slice
    .map((candle) => {
      const level = Math.min(
        SPARK_BLOCKS.length - 1,
        Math.floor((candle.volume / max) * (SPARK_BLOCKS.length - 1)),
      );
      return SPARK_BLOCKS[level] ?? SPARK_BLOCKS[0];
    })
    .join("");
}

export interface MarketStats {
  last: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  drawdownPct: number;
  volume: number;
  sharpe: number;
  spark: string;
}

export function marketStats(market: Market, sparkWidth = 42): MarketStats {
  const candles = market.candles;
  const first = candles[0];
  const last = candles[candles.length - 1];

  if (!first || !last) {
    return {
      last: 0,
      change: 0,
      changePct: 0,
      high: 0,
      low: 0,
      drawdownPct: 0,
      volume: 0,
      sharpe: 0,
      spark: "",
    };
  }

  const change = last.close - first.close;
  const changePct = first.close === 0 ? 0 : (change / first.close) * 100;

  let peak = -Infinity;
  let drawdownPct = 0;
  let high = -Infinity;
  let low = Infinity;
  let volume = 0;

  for (const candle of candles) {
    peak = Math.max(peak, candle.close);
    drawdownPct = Math.min(drawdownPct, (candle.close / peak - 1) * 100);
    high = Math.max(high, candle.high);
    low = Math.min(low, candle.low);
    volume += candle.volume;
  }

  const returns = candles
    .slice(1)
    .map((candle, index) =>
      candles[index] ? candle.close / candles[index]!.close - 1 : 0,
    );
  const mean = returns.reduce((sum, value) => sum + value, 0) / (returns.length || 1);
  const variance =
    returns.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
    (returns.length || 1);
  const volatility = Math.sqrt(variance);
  const sharpe = volatility === 0 ? 0 : (mean / volatility) * Math.sqrt(252);

  return {
    last: last.close,
    change,
    changePct,
    high,
    low,
    drawdownPct,
    volume,
    sharpe,
    spark: sparkline(candleCloses(candles), sparkWidth),
  };
}

export function formatPrice(value: number): string {
  return value.toFixed(2);
}

export function formatPct(value: number): string {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${Math.abs(value).toFixed(2)}%`;
}

export function formatCompact(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(Math.round(value));
}

const TICKERS = [
  "NVDA",
  "AAPL",
  "MSFT",
  "TSLA",
  "AMD",
  "META",
  "GOOGL",
  "AMZN",
  "BTC",
  "ETH",
  "SPX",
  "QQQ",
] as const;

export interface TickerMove {
  symbol: string;
  pct: number;
}

export function tickerMoves(market: Market): TickerMove[] {
  return TICKERS.map((symbol, index) => {
    const random = mulberry32(
      mixSeed(market.seed, market.candles.length, index + 1),
    );
    return { symbol, pct: (random() - 0.45) * 5.2 };
  });
}

export interface Trade {
  time: string;
  price: number;
  size: number;
  side: "BUY" | "SELL";
}

export function recentTrades(
  market: Market,
  count = 8,
  now = Date.now(),
): Trade[] {
  const candles = market.candles.slice(-count);

  return candles
    .map((candle, index) => {
      const random = mulberry32(mixSeed(market.seed, Math.round(candle.close * 100)));
      const jitter = (random() - 0.5) * candle.close * 0.0016;
      const age = (candles.length - index) * 7000;
      const stamp = new Date(now - age);

      return {
        time: `${String(stamp.getHours()).padStart(2, "0")}:${String(
          stamp.getMinutes(),
        ).padStart(2, "0")}:${String(stamp.getSeconds()).padStart(2, "0")}`,
        price: candle.close + jitter,
        size: Math.max(1, Math.round(candle.volume / (60 + random() * 140))),
        side: candle.close >= candle.open ? "BUY" : "SELL",
      } satisfies Trade;
    })
    .reverse();
}
