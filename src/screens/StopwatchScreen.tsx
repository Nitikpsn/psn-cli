import { TextAttributes } from "@opentui/core";
import { useKeyboard, useTerminalDimensions } from "@opentui/react";
import { useState } from "react";
import { Layout } from "../components/Layout.tsx";
import type { StopwatchApi } from "../hooks/useStopwatch.ts";
import { colors, scrollbarOptions } from "../theme.ts";
import { formatStopwatch } from "../time.ts";

interface StopwatchScreenProps {
  stopwatch: StopwatchApi;
  onHome: () => void;
  onQuit: () => void;
}

export function StopwatchScreen({
  stopwatch,
  onHome,
  onQuit,
}: StopwatchScreenProps) {
  const { width } = useTerminalDimensions();
  const [notice, setNotice] = useState<string | null>(null);

  const { elapsedMs, laps, running } = stopwatch;
  const started = elapsedMs > 0;
  const statusText = running ? "Running" : started ? "Paused" : "Ready";
  const statusColor = running
    ? colors.accent
    : started
      ? colors.warning
      : colors.muted;

  const defaultMessage = running
    ? "l records a lap · keeps running elsewhere."
    : started
      ? "Enter resumes · r resets."
      : "Enter starts · l laps · r resets.";

  useKeyboard((key) => {
    if (key.ctrl && key.name === "c") {
      key.preventDefault();
      onQuit();
      return;
    }

    if (key.name === "escape") {
      key.preventDefault();
      onHome();
      return;
    }

    if (key.name === "return" || key.name === "space") {
      key.preventDefault();
      stopwatch.toggle();
      setNotice(running ? "Stopwatch paused" : "Stopwatch started");
      return;
    }

    if (key.name === "l") {
      key.preventDefault();
      if (!running) {
        setNotice("Start the stopwatch to record laps");
        return;
      }
      stopwatch.lap();
      setNotice(`Lap ${laps.length + 1} recorded`);
      return;
    }

    if (key.name === "r") {
      key.preventDefault();
      stopwatch.reset();
      setNotice("Stopwatch reset");
      return;
    }

    if (key.name === "q") {
      key.preventDefault();
      onQuit();
    }
  });

  return (
    <Layout
      title="Stopwatch"
      subtitle={statusText.toLowerCase()}
      hints={
        width >= 90
          ? "Enter start/pause · l lap · r reset · Esc back · q quit"
          : "Enter run/pause · l lap · r reset · Esc back"
      }
      message={notice ?? defaultMessage}
      tone={notice ? "accent" : "muted"}
    >
      <box flexDirection="column" flexGrow={1} gap={1}>
        <box
          flexDirection="column"
          alignItems="center"
          flexShrink={0}
          gap={0}
        >
          <text fg={statusColor} attributes={TextAttributes.BOLD}>
            {statusText.toUpperCase()}
          </text>
          <text fg={colors.text} attributes={TextAttributes.BOLD}>
            {formatStopwatch(elapsedMs)}
          </text>
        </box>

        <box flexDirection="column" flexGrow={1} minHeight={0}>
          <text fg={colors.text} attributes={TextAttributes.BOLD} flexShrink={0}>
            {`Laps (${laps.length})`}
          </text>
          <scrollbox
            flexGrow={1}
            focusable={false}
            scrollY
            scrollX={false}
            paddingTop={1}
            paddingLeft={1}
            paddingRight={1}
            verticalScrollbarOptions={scrollbarOptions}
          >
            {laps.length === 0 ? (
              <box flexDirection="column">
                <text fg={colors.muted}>No laps recorded yet.</text>
                <text fg={colors.faint}>
                  Start the stopwatch, then press l to capture a split.
                </text>
              </box>
            ) : (
              <box flexDirection="column">
                <box flexDirection="row" height={1} flexShrink={0}>
                  <text fg={colors.faint}>{"  # "}</text>
                  <text fg={colors.faint}>{"SPLIT".padEnd(13)}</text>
                  <text fg={colors.faint}>TOTAL</text>
                </box>
                {laps.map((lap) => {
                  const isLatest = lap.index === laps.length;

                  return (
                    <box
                      key={lap.index}
                      flexDirection="row"
                      height={1}
                      flexShrink={0}
                    >
                      <text fg={isLatest ? colors.accent : colors.muted}>
                        {String(lap.index).padStart(3, " ")}
                      </text>
                      <text fg={colors.faint}> </text>
                      <text fg={isLatest ? colors.text : colors.muted}>
                        {formatStopwatch(lap.splitMs).padEnd(13)}
                      </text>
                      <text fg={isLatest ? colors.accent : colors.faint}>
                        {formatStopwatch(lap.totalMs)}
                      </text>
                    </box>
                  );
                })}
              </box>
            )}
          </scrollbox>
        </box>
      </box>
    </Layout>
  );
}
