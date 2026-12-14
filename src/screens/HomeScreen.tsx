import { TextAttributes } from "@opentui/core";
import { useKeyboard, useTerminalDimensions } from "@opentui/react";
import { Layout } from "../components/Layout.tsx";
import type { LarpApi } from "../hooks/useLarp.ts";
import type { StopwatchApi } from "../hooks/useStopwatch.ts";
import type { TimerApi } from "../hooks/useTimer.ts";
import { colors } from "../theme.ts";
import { formatCountdown, formatMinutes, formatStopwatch } from "../time.ts";
import type { ScreenId, Task } from "../types.ts";

type FeatureId = Exclude<ScreenId, "home">;

interface Feature {
  id: FeatureId;
  title: string;
}

const FEATURES: Feature[] = [
  { id: "tasks", title: "Tasks" },
  { id: "timer", title: "Timer" },
  { id: "stopwatch", title: "Stopwatch" },
  { id: "larp", title: "LARP" },
];

interface Activity {
  text: string;
  color: string;
  live: boolean;
}

interface HomeScreenProps {
  tasks: Task[];
  timer: TimerApi;
  stopwatch: StopwatchApi;
  larp: LarpApi;
  selected: number;
  onSelect: (index: number) => void;
  onOpen: (screen: FeatureId) => void;
  onQuit: () => void;
}

export function HomeScreen({
  tasks,
  timer,
  stopwatch,
  larp,
  selected,
  onSelect,
  onOpen,
  onQuit,
}: HomeScreenProps) {
  const { width } = useTerminalDimensions();
  const stacked = width < 52;

  const openTasks = tasks.filter((task) => !task.completed).length;
  const doneTasks = tasks.length - openTasks;

  const timerPaused =
    !timer.running && !timer.finished && timer.remainingMs < timer.durationSec * 1000;

  const activities: Record<FeatureId, Activity> = {
    tasks: {
      text: `${openTasks} open${doneTasks > 0 ? ` · ${doneTasks} done` : ""}`,
      color: openTasks > 0 ? colors.accent : colors.faint,
      live: openTasks > 0,
    },
    timer: timer.finished
      ? { text: "time's up", color: colors.success, live: true }
      : timer.running
        ? {
            text: `${formatCountdown(timer.remainingMs)} left`,
            color: colors.accent,
            live: true,
          }
        : timerPaused
          ? {
              text: `${formatCountdown(timer.remainingMs)} paused`,
              color: colors.warning,
              live: false,
            }
          : {
              text: formatMinutes(timer.durationSec),
              color: colors.faint,
              live: false,
            },
    stopwatch:
      stopwatch.elapsedMs > 0
        ? {
            text: formatStopwatch(stopwatch.elapsedMs),
            color: stopwatch.running ? colors.accent : colors.warning,
            live: stopwatch.running,
          }
        : { text: "ready", color: colors.faint, live: false },
    larp: larp.running
      ? { text: "live", color: colors.accent, live: true }
      : { text: "paused", color: colors.warning, live: false },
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
      const active = FEATURES[selected];
      if (active) onOpen(active.id);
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

  const rows = stacked
    ? FEATURES.map((feature) => [feature])
    : [FEATURES.slice(0, 2), FEATURES.slice(2)];

  return (
    <Layout
      title="Home"
      hints="↑↓←→ move · Enter open · 1-4 jump · q quit"
    >
      <box flexDirection="column" flexGrow={1} gap={1}>
        {rows.map((row, rowIndex) => (
          <box key={rowIndex} flexDirection="row" flexGrow={1} gap={1}>
            {row.map((feature) => {
              const index = FEATURES.indexOf(feature);
              const isSelected = index === selected;
              const activity = activities[feature.id];

              return (
                <box
                  key={feature.id}
                  flexGrow={1}
                  flexDirection="column"
                  alignItems="center"
                  justifyContent="center"
                  paddingX={1}
                  border
                  borderStyle={isSelected ? "heavy" : "rounded"}
                  borderColor={isSelected ? colors.accent : colors.border}
                  backgroundColor={isSelected ? colors.selected : undefined}
                  title={` ${index + 1}. ${feature.title} `}
                  titleColor={isSelected ? colors.accent : colors.muted}
                  onMouseDown={() => {
                    onSelect(index);
                    onOpen(feature.id);
                  }}
                >
                  <box flexDirection="row" gap={1} alignItems="center">
                    <text fg={activity.live ? activity.color : colors.faint}>
                      {activity.live ? "●" : "○"}
                    </text>
                    <text
                      fg={activity.color}
                      attributes={
                        activity.live ? TextAttributes.BOLD : TextAttributes.NONE
                      }
                      wrapMode="none"
                      truncate
                    >
                      {activity.text}
                    </text>
                  </box>
                </box>
              );
            })}
          </box>
        ))}
      </box>
    </Layout>
  );
}
