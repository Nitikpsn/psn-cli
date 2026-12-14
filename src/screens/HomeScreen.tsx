import { TextAttributes } from "@opentui/core";
import { useKeyboard, useTerminalDimensions } from "@opentui/react";
import { Layout } from "../components/Layout.tsx";
import type { LarpApi } from "../hooks/useLarp.ts";
import type { StopwatchApi } from "../hooks/useStopwatch.ts";
import type { TimerApi } from "../hooks/useTimer.ts";
import {
  cpuUsage,
  formatUptime,
  makeBar,
  MEM_TOTAL,
  memUsage,
} from "../larp.ts";
import { priorityMeta, sortTasks } from "../tasks.ts";
import { colors } from "../theme.ts";
import { formatCountdown, formatMinutes, formatStopwatch } from "../time.ts";
import type { ScreenId, Task } from "../types.ts";

type FeatureId = Exclude<ScreenId, "home">;

interface Feature {
  id: FeatureId;
  title: string;
  note: string;
}

const FEATURES: Feature[] = [
  { id: "tasks", title: "tasks", note: "write it down, check it off." },
  { id: "timer", title: "timer", note: "a countdown that keeps going." },
  { id: "stopwatch", title: "stopwatch", note: "laps, splits, and all that." },
  { id: "larp", title: "larp", note: "pretend to be an arch user." },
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
  const { width, height } = useTerminalDimensions();
  const wide = width >= 76 && height >= 20;

  const openTasks = tasks.filter((task) => !task.completed);
  const doneTasks = tasks.length - openTasks.length;

  const timerPaused =
    !timer.running && !timer.finished && timer.remainingMs < timer.durationSec * 1000;

  const activities: Record<FeatureId, Activity> = {
    tasks: {
      text:
        openTasks.length > 0
          ? `${openTasks.length} open${doneTasks > 0 ? ` · ${doneTasks} done` : ""}`
          : tasks.length > 0
            ? "all done"
            : "empty",
      color: openTasks.length > 0 ? colors.accent : colors.faint,
      live: openTasks.length > 0,
    },
    timer: timer.finished
      ? { text: "done", color: colors.success, live: true }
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

  const activeFeature = FEATURES[selected] ?? FEATURES[0]!;
  const timerColor = timer.finished
    ? colors.success
    : timer.running
      ? colors.accent
      : timerPaused
        ? colors.warning
        : colors.faint;
  const timerStatus = timer.finished
    ? "done"
    : timer.running
      ? "running"
      : timerPaused
        ? "paused"
        : "ready";

  const preview = (() => {
    if (activeFeature.id === "tasks") {
      const listed = sortTasks(tasks).slice(0, 5);
      const rest = tasks.length - listed.length;

      if (listed.length === 0) {
        return <text fg={colors.faint}>nothing here yet.</text>;
      }

      return (
        <box flexDirection="column">
          {listed.map((task) => {
            const meta = priorityMeta[task.priority];

            return (
              <box key={task.id} flexDirection="row" height={1}>
                <text
                  flexShrink={0}
                  fg={task.completed ? colors.faint : colors.muted}
                >
                  {task.completed ? "[x] " : "[ ] "}
                </text>
                <text flexShrink={0} fg={meta.color}>
                  {`${meta.label.toLowerCase().padEnd(7)}`}
                </text>
                <text
                  flexGrow={1}
                  fg={task.completed ? colors.faint : colors.text}
                  attributes={
                    task.completed ? TextAttributes.STRIKETHROUGH : TextAttributes.NONE
                  }
                  wrapMode="none"
                  truncate
                >
                  {task.title}
                </text>
              </box>
            );
          })}
          {rest > 0 ? (
            <text fg={colors.faint}>{`+${rest} more`}</text>
          ) : null}
        </box>
      );
    }

    if (activeFeature.id === "timer") {
      const ratio = timer.durationSec > 0 ? timer.remainingMs / (timer.durationSec * 1000) : 0;
      const barWidth = 26;
      const filled = Math.round(Math.max(0, Math.min(1, ratio)) * barWidth);

      return (
        <box flexDirection="column">
          <text fg={timerColor} attributes={TextAttributes.BOLD}>
            {formatCountdown(timer.remainingMs)}
          </text>
          <text fg={colors.faint}>{timerStatus}</text>
          <box flexDirection="row">
            <text fg={timerColor}>{"━".repeat(filled)}</text>
            <text fg={colors.border}>{"─".repeat(barWidth - filled)}</text>
          </box>
          <text fg={colors.faint}>{`preset ${formatMinutes(timer.durationSec)}`}</text>
        </box>
      );
    }

    if (activeFeature.id === "stopwatch") {
      const latest = stopwatch.laps[stopwatch.laps.length - 1];

      return (
        <box flexDirection="column">
          <text fg={colors.text} attributes={TextAttributes.BOLD}>
            {formatStopwatch(stopwatch.elapsedMs)}
          </text>
          <text fg={colors.faint}>
            {stopwatch.running ? "running" : stopwatch.elapsedMs > 0 ? "paused" : "ready"}
          </text>
          {latest ? (
            <text fg={colors.faint}>
              {`lap ${latest.index}   ${formatStopwatch(latest.splitMs)}`}
            </text>
          ) : (
            <text fg={colors.faint}>no laps yet.</text>
          )}
        </box>
      );
    }

    const usage = cpuUsage(larp.system);
    const net = larp.system.net[larp.system.net.length - 1] ?? 0;

    return (
      <box flexDirection="column">
        <text fg={colors.text} attributes={TextAttributes.BOLD}>
          user@arch
        </text>
        <text fg={colors.faint}>
          {`up ${formatUptime(larp.system.uptime)} · ${larp.system.cores.length} cores`}
        </text>
        <box flexDirection="row" paddingTop={1}>
          <text fg={colors.faint}>{"cpu  "}</text>
          <text fg={colors.muted}>{makeBar(usage, 14)}</text>
          <text fg={colors.text}>{` ${Math.round(usage)}%`}</text>
        </box>
        <box flexDirection="row">
          <text fg={colors.faint}>{"mem  "}</text>
          <text fg={colors.muted}>{makeBar(memUsage(larp.system), 14)}</text>
          <text fg={colors.text}>
            {` ${larp.system.memUsed.toFixed(1)}/${MEM_TOTAL}G`}
          </text>
        </box>
        <text fg={colors.faint}>{`net  ${Math.round(net)} KB/s`}</text>
      </box>
    );
  })();

  return (
    <Layout
      title="home"
      hints={
        width >= 60
          ? "↑↓ move · enter open · 1-4 jump · q quit"
          : "↑↓ · enter · 1-4 · q"
      }
    >
      <box flexDirection="row" flexGrow={1} gap={wide ? 4 : 0}>
        <box
          flexDirection="column"
          flexGrow={wide ? 0 : 1}
          flexShrink={0}
          width={wide ? 36 : undefined}
          gap={1}
        >
          <box
            flexDirection="column"
            flexShrink={0}
            paddingBottom={1}
            border={["bottom"]}
            borderColor={colors.border}
          >
            <text fg={colors.faint}>tools</text>
          </box>

          <box flexDirection="column" flexShrink={0}>
            {FEATURES.map((feature, index) => {
              const isSelected = index === selected;
              const activity = activities[feature.id];

              return (
                <box
                  key={feature.id}
                  flexDirection="row"
                  height={1}
                  paddingX={1}
                  backgroundColor={isSelected ? colors.selected : undefined}
                  onMouseDown={() => {
                    onSelect(index);
                    onOpen(feature.id);
                  }}
                >
                  <text fg={isSelected ? colors.accent : colors.faint}>
                    {isSelected ? "▸ " : "  "}
                  </text>
                  <text fg={isSelected ? colors.accent : colors.faint}>
                    {`${index + 1}  `}
                  </text>
                  <text
                    flexGrow={1}
                    fg={isSelected ? colors.accent : colors.muted}
                    attributes={isSelected ? TextAttributes.BOLD : TextAttributes.NONE}
                  >
                    {feature.title}
                  </text>
                  <text
                    fg={activity.color}
                    attributes={activity.live ? TextAttributes.BOLD : TextAttributes.NONE}
                    wrapMode="none"
                    truncate
                  >
                    {activity.text}
                  </text>
                </box>
              );
            })}
          </box>

          {height >= 18 ? (
            <text fg={colors.faint} wrapMode="none" truncate>
              {activeFeature.note}
            </text>
          ) : null}
        </box>

        {wide ? (
          <box flexDirection="column" flexGrow={1} minWidth={0}>
            <box
              flexDirection="column"
              flexShrink={0}
              paddingBottom={1}
              border={["bottom"]}
              borderColor={colors.border}
            >
              <text fg={colors.faint}>{activeFeature.title}</text>
            </box>
            <box flexDirection="column" paddingTop={1}>
              {preview}
            </box>
          </box>
        ) : null}
      </box>
    </Layout>
  );
}
