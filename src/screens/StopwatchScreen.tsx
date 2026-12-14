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
  const { width, height } = useTerminalDimensions();
  const [notice, setNotice] = useState<string | null>(null);

  const { elapsedMs, laps, running } = stopwatch;
  const started = elapsedMs > 0;
  const statusText = running ? "running" : started ? "paused" : "ready";

  const clock = formatStopwatch(elapsedMs);
  const available = width - 12;
  const font =
    height >= 16 && clock.length * 10 <= available ? "block" : null;

  const defaultMessage = running
    ? "l records a lap · keeps running elsewhere."
    : started
      ? "enter resumes · r resets."
      : "enter starts · l laps · r resets.";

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
      setNotice(running ? "stopwatch paused" : "stopwatch started");
      return;
    }

    if (key.name === "l") {
      key.preventDefault();
      if (!running) {
        setNotice("start the stopwatch to record laps");
        return;
      }
      stopwatch.lap();
      setNotice(`lap ${laps.length + 1} recorded`);
      return;
    }

    if (key.name === "r") {
      key.preventDefault();
      stopwatch.reset();
      setNotice("stopwatch reset");
      return;
    }

    if (key.name === "q") {
      key.preventDefault();
      onQuit();
    }
  });

  return (
    <Layout
      title="stopwatch"
      subtitle={statusText}
      hints={
        width >= 90
          ? "enter start/pause · l lap · r reset · esc back · q quit"
          : "enter · l lap · r reset · esc"
      }
      message={notice ?? defaultMessage}
      tone={notice ? "accent" : "muted"}
    >
      <box flexDirection="column" flexGrow={1} gap={1}>
        <box
          flexDirection="column"
          alignItems="center"
          flexShrink={0}
          paddingY={1}
        >
          {font ? (
            <ascii-font text={clock} font={font} color={colors.text} />
          ) : (
            <text fg={colors.text} attributes={TextAttributes.BOLD}>
              {clock}
            </text>
          )}
        </box>

        <box flexDirection="column" flexGrow={1} minHeight={0}>
          <box
            flexDirection="row"
            justifyContent="space-between"
            flexShrink={0}
            paddingX={1}
            paddingBottom={1}
            border={["bottom"]}
            borderColor={colors.border}
          >
            <text fg={colors.faint}>laps</text>
            <text fg={colors.faint}>
              {laps.length === 0
                ? "none"
                : `${laps.length} recorded`}
            </text>
          </box>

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
                <text fg={colors.muted}>no laps yet.</text>
                <text fg={colors.faint}>
                  start it, then press l to capture a split.
                </text>
              </box>
            ) : (
              <box flexDirection="column">
                <box flexDirection="row" height={1} flexShrink={0}>
                  <text fg={colors.faint}>{"  #  "}</text>
                  <text fg={colors.faint}>{"split".padEnd(13)}</text>
                  <text fg={colors.faint}>total</text>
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
                      <text
                        flexShrink={0}
                        fg={isLatest ? colors.accent : colors.muted}
                      >
                        {String(lap.index).padStart(3, " ")}
                        {"  "}
                      </text>
                      <text
                        flexShrink={0}
                        fg={isLatest ? colors.text : colors.muted}
                      >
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
