import { TextAttributes } from "@opentui/core";
import { useKeyboard, useTerminalDimensions } from "@opentui/react";
import { useState } from "react";
import { Layout } from "../components/Layout.tsx";
import type { TimerApi } from "../hooks/useTimer.ts";
import { colors } from "../theme.ts";
import {
  clamp,
  formatCountdown,
  presetLabel,
  TIMER_PRESETS,
} from "../time.ts";

interface TimerScreenProps {
  timer: TimerApi;
  onHome: () => void;
  onQuit: () => void;
}

export function TimerScreen({ timer, onHome, onQuit }: TimerScreenProps) {
  const { width, height } = useTerminalDimensions();
  const [notice, setNotice] = useState<string | null>(null);

  const totalMs = timer.durationSec * 1000;
  const ratio = totalMs > 0 ? timer.remainingMs / totalMs : 0;
  const barWidth = clamp(width - 12, 16, 56);
  const filled = Math.round(clamp(ratio, 0, 1) * barWidth);

  const paused =
    !timer.running && !timer.finished && timer.remainingMs < totalMs;

  const barColor = timer.finished
    ? colors.success
    : timer.running
      ? colors.accent
      : paused
        ? colors.warning
        : colors.faint;

  const statusText = timer.finished
    ? "Time's up!"
    : timer.running
      ? "Running"
      : paused
        ? "Paused"
        : "Ready";

  const clock = formatCountdown(timer.remainingMs);
  const clockColor = timer.finished
    ? colors.success
    : timer.running
      ? colors.accent
      : paused
        ? colors.warning
        : colors.text;

  // Pick the fattest ASCII clock that still fits the terminal.
  const available = width - 10;
  const font =
    height >= 16 && clock.length * 10 <= available
      ? "block"
      : height >= 13 && clock.length * 6 <= available
        ? "slick"
        : null;

  const changePreset = (direction: 1 | -1) => {
    if (timer.running) {
      setNotice("Pause the timer before changing the duration");
      return;
    }
    timer.stepPreset(direction);
    setNotice(null);
  };

  const adjustMinutes = (delta: number) => {
    if (timer.running) {
      setNotice("Pause the timer before changing the duration");
      return;
    }
    timer.adjustMinutes(delta);
    setNotice(null);
  };

  const choosePreset = (index: number) => {
    const minutes = TIMER_PRESETS[index];
    if (minutes === undefined) return;
    if (timer.running) {
      setNotice("Pause the timer before changing the duration");
      return;
    }
    timer.setDuration(minutes * 60);
    setNotice(null);
  };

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
      setNotice(null);
      timer.toggle();
      return;
    }

    if (key.name === "r") {
      key.preventDefault();
      timer.reset();
      setNotice("Timer reset");
      return;
    }

    if (key.name === "up" || key.name === "k") {
      key.preventDefault();
      changePreset(1);
      return;
    }

    if (key.name === "down" || key.name === "j") {
      key.preventDefault();
      changePreset(-1);
      return;
    }

    if (key.name === "+" || key.name === "=") {
      key.preventDefault();
      adjustMinutes(1);
      return;
    }

    if (key.name === "-" || key.name === "_") {
      key.preventDefault();
      adjustMinutes(-1);
      return;
    }

    const index = Number(key.name) - 1;
    if (
      key.name.length === 1 &&
      index >= 0 &&
      index < TIMER_PRESETS.length
    ) {
      key.preventDefault();
      choosePreset(index);
      return;
    }

    if (key.name === "q") {
      key.preventDefault();
      onQuit();
    }
  });

  return (
    <Layout
      title="Timer"
      subtitle={statusText.toLowerCase()}
      hints={
        width >= 90
          ? "Enter start/pause · ↑/↓ preset · 1-8 pick · -/+ min · r reset · Esc back · q quit"
          : "Enter run/pause · 1-8 · r reset · Esc back"
      }
      message={notice}
      tone={timer.finished ? "success" : notice ? "accent" : "muted"}
    >
      <box
        flexDirection="column"
        flexGrow={1}
        alignItems="center"
        justifyContent="center"
        gap={1}
      >
        {font ? (
          <ascii-font text={clock} font={font} color={clockColor} />
        ) : (
          <text fg={clockColor} attributes={TextAttributes.BOLD}>
            {clock}
          </text>
        )}
        <text fg={barColor} wrapMode="none">
          {`${"█".repeat(filled)}${"░".repeat(barWidth - filled)}`}
        </text>

        <box
          flexDirection="row"
          gap={2}
          flexWrap="wrap"
          justifyContent="center"
          paddingTop={1}
        >
          {TIMER_PRESETS.map((minutes, index) => {
            const selected = Math.round(timer.durationSec / 60) === minutes;

            return (
              <text
                key={minutes}
                fg={selected ? colors.accent : colors.faint}
                attributes={
                  selected ? TextAttributes.BOLD : TextAttributes.NONE
                }
              >
                {`${index + 1}:${presetLabel(minutes).padStart(3)}`}
              </text>
            );
          })}
        </box>
      </box>
    </Layout>
  );
}

