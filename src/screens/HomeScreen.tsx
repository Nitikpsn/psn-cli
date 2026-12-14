import { TextAttributes } from "@opentui/core";
import { useKeyboard, useTerminalDimensions } from "@opentui/react";
import { Layout } from "../components/Layout.tsx";
import { colors } from "../theme.ts";
import { formatCountdown, formatMinutes, formatStopwatch } from "../time.ts";
import type { TimerApi } from "../hooks/useTimer.ts";
import type { StopwatchApi } from "../hooks/useStopwatch.ts";
import type { LarpApi } from "../hooks/useLarp.ts";
import { formatPrice, marketStats } from "../larp.ts";
import type { ScreenId } from "../types.ts";

type FeatureId = Exclude<ScreenId, "home">;

interface Feature {
  id: FeatureId;
  title: string;
  tagline: string;
  detail: string;
}

const FEATURES: Feature[] = [
  {
    id: "tasks",
    title: "Tasks",
    tagline: "To-dos & priorities",
    detail:
      "Capture tasks, set priorities, mark them done, and clear finished work. Saved automatically.",
  },
  {
    id: "timer",
    title: "Timer",
    tagline: "Focused countdowns",
    detail:
      "Pick a preset, then start, pause, or reset. A running timer keeps counting on other pages.",
  },
  {
    id: "stopwatch",
    title: "Stopwatch",
    tagline: "Elapsed time & laps",
    detail:
      "Start, pause, and record laps. The clock keeps running while you browse the rest of the app.",
  },
  {
    id: "larp",
    title: "LARP",
    tagline: "Terminal trading desk",
    detail:
      "A convincing paper-trading dashboard: candlesticks, volume, movers, and a live tape. Entirely simulated.",
  },
];

interface HomeScreenProps {
  openTasks: number;
  doneTasks: number;
  timer: TimerApi;
  stopwatch: StopwatchApi;
  larp: LarpApi;
  selected: number;
  onSelect: (index: number) => void;
  onOpen: (screen: FeatureId) => void;
  onQuit: () => void;
}

export function HomeScreen({
  openTasks,
  doneTasks,
  timer,
  stopwatch,
  larp,
  selected,
  onSelect,
  onOpen,
  onQuit,
}: HomeScreenProps) {
  const { width } = useTerminalDimensions();
  const horizontal = width >= 96;

  const active = FEATURES[selected] ?? FEATURES[0]!;

  const stats: Record<FeatureId, string> = {
    tasks: `${openTasks} open · ${doneTasks} done`,
    timer: timer.finished
      ? "Time's up!"
      : timer.running
        ? `${formatCountdown(timer.remainingMs)} left`
        : `${formatMinutes(timer.durationSec)} ready`,
    stopwatch:
      stopwatch.elapsedMs > 0
        ? formatStopwatch(stopwatch.elapsedMs)
        : "Ready to start",
    larp: `${formatPrice(marketStats(larp.market, 0).last)} NAV`,
  };

  useKeyboard((key) => {
    if (key.ctrl && key.name === "c") {
      key.preventDefault();
      onQuit();
      return;
    }

    if (
      key.name === "left" ||
      key.name === "up" ||
      key.name === "h" ||
      key.name === "k"
    ) {
      key.preventDefault();
      onSelect((selected - 1 + FEATURES.length) % FEATURES.length);
      return;
    }

    if (
      key.name === "right" ||
      key.name === "down" ||
      key.name === "l" ||
      key.name === "j"
    ) {
      key.preventDefault();
      onSelect((selected + 1) % FEATURES.length);
      return;
    }

    if (key.name === "return" || key.name === "space") {
      key.preventDefault();
      onOpen(active.id);
      return;
    }

    const index = Number(key.name) - 1;
    if (key.name.length === 1 && index >= 0 && index < FEATURES.length) {
      key.preventDefault();
      const feature = FEATURES[index];
      if (feature) {
        onSelect(index);
        onOpen(feature.id);
      }
      return;
    }

    if (key.name === "q") {
      key.preventDefault();
      onQuit();
    }
  });

  return (
    <Layout
      title="Home"
      subtitle={`${FEATURES.length} tools`}
      hints="↑/↓/←/→ browse · Enter open · 1-4 jump · q quit"
      message="All data stays local. Timers keep running while you browse."
    >
      <box flexDirection="column" flexGrow={1} gap={1}>
        <box flexDirection="column" flexShrink={0}>
          <text fg={colors.text} attributes={TextAttributes.BOLD}>
            What are we working on?
          </text>
          <text fg={colors.muted}>
            Four tools, one terminal. Everything stays on this machine.
          </text>
        </box>

        <scrollbox
          flexGrow={1}
          focusable={false}
          scrollY
          scrollX={false}
          paddingRight={1}
          verticalScrollbarOptions={{
            showArrows: false,
            trackOptions: {
              foregroundColor: colors.faint,
              backgroundColor: colors.selected,
            },
          }}
        >
          <box
            flexDirection={horizontal ? "row" : "column"}
            gap={1}
            paddingBottom={1}
          >
            {FEATURES.map((feature, index) => {
              const isSelected = index === selected;

              return (
                <box
                  key={feature.id}
                  flexDirection="column"
                  flexGrow={horizontal ? 1 : 0}
                  flexBasis={horizontal ? 0 : undefined}
                  height={horizontal ? 6 : 4}
                  border
                  borderStyle={isSelected ? "heavy" : "rounded"}
                  borderColor={isSelected ? colors.accent : colors.border}
                  backgroundColor={isSelected ? colors.selected : undefined}
                  title={` ${index + 1}. ${feature.title} `}
                  titleColor={isSelected ? colors.accent : colors.muted}
                  paddingX={1}
                  onMouseDown={() => {
                    onSelect(index);
                    onOpen(feature.id);
                  }}
                >
                  <text fg={colors.muted} wrapMode="none" truncate>
                    {feature.tagline}
                  </text>
                  <box flexGrow={1} />
                  <text
                    fg={isSelected ? colors.text : colors.muted}
                    wrapMode="none"
                    truncate
                  >
                    {stats[feature.id]}
                  </text>
                  {horizontal ? (
                    <text
                      fg={isSelected ? colors.accent : colors.faint}
                      wrapMode="none"
                      truncate
                    >
                      {isSelected ? "▸ Enter to open" : " "}
                    </text>
                  ) : null}
                </box>
              );
            })}
          </box>

          <box
            flexDirection="row"
            height={3}
            gap={1}
            border
            borderStyle="rounded"
            borderColor={colors.border}
            paddingX={1}
            alignItems="center"
          >
            <text fg={colors.accent} attributes={TextAttributes.BOLD}>
              {active.title}
            </text>
            <text fg={colors.muted} wrapMode="none" truncate>
              {active.detail}
            </text>
          </box>
        </scrollbox>
      </box>
    </Layout>
  );


}







