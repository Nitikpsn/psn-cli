// screenshots. renders every page offscreen with opentui's test renderer,
// grabs the styled characters, and lets the python script turn them into pngs.
import { testRender } from "@opentui/react/test-utils";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ReactNode } from "react";
import type { LarpApi } from "../src/hooks/useLarp.ts";
import type { StopwatchApi } from "../src/hooks/useStopwatch.ts";
import type { TimerApi } from "../src/hooks/useTimer.ts";
import { createSystem } from "../src/larp.ts";
import { HomeScreen } from "../src/screens/HomeScreen.tsx";
import { LarpScreen } from "../src/screens/LarpScreen.tsx";
import { StopwatchScreen } from "../src/screens/StopwatchScreen.tsx";
import { TasksScreen } from "../src/screens/TasksScreen.tsx";
import { TimerScreen } from "../src/screens/TimerScreen.tsx";
import type { Task } from "../src/types.ts";

const tasks: Task[] = [
  {
    id: "1",
    title: "finish the psn-cli screenshots",
    completed: false,
    priority: "high",
    createdAt: "2026-12-14T09:12:00.000Z",
  },
  {
    id: "2",
    title: "read the opentui docs",
    completed: false,
    priority: "medium",
    createdAt: "2026-12-14T10:03:00.000Z",
  },
  {
    id: "3",
    title: "clean up the rice",
    completed: true,
    priority: "low",
    createdAt: "2026-12-14T11:40:00.000Z",
  },
  {
    id: "4",
    title: "ship v0.1",
    completed: false,
    priority: "high",
    createdAt: "2026-12-15T08:20:00.000Z",
  },
  {
    id: "5",
    title: "update dotfiles",
    completed: true,
    priority: "medium",
    createdAt: "2026-12-15T09:01:00.000Z",
  },
  {
    id: "6",
    title: "touch grass",
    completed: false,
    priority: "low",
    createdAt: "2026-12-15T09:30:00.000Z",
  },
];

const stub = () => {};

const timer: TimerApi = {
  durationSec: 25 * 60,
  remainingMs: 17 * 60_000 + 32_000,
  running: true,
  finished: false,
  toggle: stub,
  reset: stub,
  setDuration: stub,
  stepPreset: stub,
  adjustMinutes: stub,
};

const stopwatch: StopwatchApi = {
  elapsedMs: 12 * 60_000 + 34_560,
  laps: [
    { index: 1, splitMs: 244_560, totalMs: 244_560 },
    { index: 2, splitMs: 251_120, totalMs: 495_680 },
    { index: 3, splitMs: 258_880, totalMs: 754_560 },
  ],
  running: true,
  toggle: stub,
  lap: stub,
  reset: stub,
};

const larp: LarpApi = {
  system: createSystem(20261215),
  running: true,
  toggle: stub,
  reset: stub,
};

const pages: Array<{
  name: string;
  width: number;
  height: number;
  node: ReactNode;
}> = [
  {
    name: "home",
    width: 130,
    height: 26,
    node: (
      <HomeScreen
        tasks={tasks}
        timer={timer}
        stopwatch={stopwatch}
        larp={larp}
        selected={0}
        onSelect={stub}
        onOpen={stub}
        onQuit={stub}
      />
    ),
  },
  {
    name: "tasks",
    width: 130,
    height: 26,
    node: (
      <TasksScreen
        tasks={tasks}
        setTasks={stub}
        storageError={null}
        onHome={stub}
        onQuit={stub}
      />
    ),
  },
  {
    name: "timer",
    width: 130,
    height: 28,
    node: <TimerScreen timer={timer} onHome={stub} onQuit={stub} />,
  },
  {
    name: "stopwatch",
    width: 130,
    height: 28,
    node: <StopwatchScreen stopwatch={stopwatch} onHome={stub} onQuit={stub} />,
  },
  {
    name: "larp",
    width: 130,
    height: 44,
    node: <LarpScreen larp={larp} onHome={stub} onQuit={stub} />,
  },
];

const frames = [];

for (const page of pages) {
  const setup = await testRender(page.node, {
    width: page.width,
    height: page.height,
  });
  await setup.renderOnce();

  const frame = setup.captureSpans();
  frames.push({
    name: page.name,
    cols: frame.cols,
    rows: frame.rows,
    lines: frame.lines.map((line) =>
      line.spans.map((span) => ({
        text: span.text,
        fg: span.fg.toInts(),
        bg: span.bg.toInts(),
        attributes: span.attributes,
        width: span.width,
      })),
    ),
  });

  await setup.dispose();
}

const scratch = mkdtempSync(join(tmpdir(), "psn-shots-"));
const framesFile = join(scratch, "frames.json");
writeFileSync(framesFile, JSON.stringify(frames));

const py = Bun.spawnSync([
  "python3",
  join(import.meta.dir, "render_screenshots.py"),
  framesFile,
  join(import.meta.dir, "..", "screenshots"),
]);

process.stdout.write(py.stdout);
process.stderr.write(py.stderr);
process.exit(py.exitCode ?? 0);
