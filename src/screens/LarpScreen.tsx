import { TextAttributes } from "@opentui/core";
import { useKeyboard, useTerminalDimensions } from "@opentui/react";
import { useState } from "react";
import { Layout } from "../components/Layout.tsx";
import type { LarpApi } from "../hooks/useLarp.ts";
import {
  cpuUsage,
  diskUsage,
  formatUptime,
  makeBar,
  MEM_TOTAL,
  memUsage,
  neofetchLines,
  sparkline,
  TUX,
  topProcs,
} from "../larp.ts";
import { colors, scrollbarOptions } from "../theme.ts";

interface LarpScreenProps {
  larp: LarpApi;
  onHome: () => void;
  onQuit: () => void;
}

export function LarpScreen({ larp, onHome, onQuit }: LarpScreenProps) {
  const { width, height } = useTerminalDimensions();
  const [notice, setNotice] = useState<string | null>(null);

  const { system, running } = larp;
  const roomy = width >= 100 && height >= 42;
  const tight = width < 72;

  const usage = cpuUsage(system);
  const load = (usage / 100) * system.cores.length;
  const netNow = system.net[system.net.length - 1] ?? 0;
  // swap is always tiny on my machine (i have 16 gigs btw)
  const swapUsed = Math.max(0, system.memUsed - 11.5) * 0.18;
  const swapUsage = (swapUsed / 8) * 100;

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
      larp.toggle();
      setNotice(running ? "paused, my fans can rest now" : "back online, btw");
      return;
    }

    if (key.name === "r") {
      key.preventDefault();
      larp.reset();
      setNotice("rerolled the rice");
      return;
    }

    if (key.name === "q") {
      key.preventDefault();
      onQuit();
    }
  });

  const header = (
    <box flexDirection="row" gap={2} flexShrink={0} alignItems="center">
      <text fg={colors.text} attributes={TextAttributes.BOLD}>
        user@arch
      </text>
      <text fg={colors.faint}>~</text>
      <text fg={colors.muted}>{`up ${formatUptime(system.uptime)}`}</text>
      <text fg={colors.faint}>{`load ${load.toFixed(2)}`}</text>
      <text fg={colors.faint}>{`${system.cores.length} cores`}</text>
      <text fg={running ? colors.accent : colors.faint}>
        {running ? "live" : "paused"}
      </text>
    </box>
  );

  const fetchPanel = (
    <box
      flexDirection="row"
      gap={2}
      flexShrink={0}
      border
      borderStyle="single"
      borderColor={colors.border}
      title=" ~/neofetch "
      titleColor={colors.faint}
      paddingX={1}
    >
      <box flexDirection="column">
        {!tight &&
          TUX.map((line, index) => (
            <text key={index} fg={colors.muted}>
              {line}
            </text>
          ))}
      </box>
      <box flexDirection="column">
        {neofetchLines(system).map(([label, value]) => (
          <box key={label} flexDirection="row" gap={1}>
            <text fg={colors.accent} attributes={TextAttributes.BOLD}>
              {label.padEnd(8)}
            </text>
            <text fg={label === "user@arch" ? colors.faint : colors.muted}>
              {label === "user@arch" ? "--------------" : value}
            </text>
          </box>
        ))}
      </box>
    </box>
  );

  const resourcePanel = (
    <box
      flexDirection="column"
      border
      borderStyle="single"
      borderColor={colors.border}
      title=" btop "
      titleColor={colors.faint}
      paddingX={1}
      flexGrow={1}
    >
      <box flexDirection="row" gap={1}>
        <text fg={colors.faint}>CPU</text>
        <text fg={colors.muted}>{makeBar(usage, 22)}</text>
        <text fg={colors.text}>{`${Math.round(usage)}%`}</text>
      </box>
      {system.cores.map((core, index) => (
        <box key={index} flexDirection="row" gap={1}>
          <text fg={colors.faint}>{`C${index}`}</text>
          <text fg={colors.muted}>{makeBar(core, 16)}</text>
          <text fg={colors.faint}>{`${Math.round(core)}%`}</text>
        </box>
      ))}
      <box flexDirection="row" gap={1}>
        <text fg={colors.faint}>MEM</text>
        <text fg={colors.muted}>{makeBar(memUsage(system), 22)}</text>
        <text fg={colors.text}>
          {`${system.memUsed.toFixed(1)}G / ${MEM_TOTAL}G`}
        </text>
      </box>
      <box flexDirection="row" gap={1}>
        <text fg={colors.faint}>SWP</text>
        <text fg={colors.muted}>{makeBar(swapUsage, 22)}</text>
        <text fg={colors.text}>{`${swapUsed.toFixed(1)}G`}</text>
      </box>
      <box flexDirection="row" gap={1}>
        <text fg={colors.faint}>DSK</text>
        <text fg={colors.muted}>{makeBar(diskUsage(system), 22)}</text>
        <text fg={colors.text}>{`${Math.round(system.diskUsed)}G`}</text>
      </box>
      <box flexDirection="row" gap={1}>
        <text fg={colors.faint}>NET</text>
        <text fg={colors.muted}>{sparkline(system.net, 22)}</text>
        <text fg={colors.faint}>{`${Math.round(netNow)}KB/s`}</text>
      </box>
    </box>
  );

  const procPanel = (
    <box
      flexDirection="column"
      border
      borderStyle="single"
      borderColor={colors.border}
      title=" htop "
      titleColor={colors.faint}
      paddingX={1}
      flexGrow={1}
    >
      <box flexDirection="row" gap={1}>
        <text fg={colors.faint}>{"  PID"}</text>
        <text fg={colors.faint}>{"COMMAND".padEnd(10)}</text>
        <text fg={colors.faint}>{"CPU%"}</text>
        <text fg={colors.faint}>{"MEM%"}</text>
      </box>
      {topProcs(system, 7).map((proc) => (
        <box key={proc.pid} flexDirection="row" gap={1}>
          <text fg={colors.faint}>
            {String(proc.pid).padStart(5, " ")}
          </text>
          <text fg={colors.muted}>{proc.name.padEnd(10)}</text>
          <text fg={colors.text}>{`${proc.cpu.toFixed(1)}`.padStart(4, " ")}</text>
          <text fg={colors.faint}>{`${proc.mem.toFixed(1)}`.padStart(4, " ")}</text>
        </box>
      ))}
    </box>
  );

  const logPanel = (
    <box
      flexDirection="column"
      border
      borderStyle="single"
      borderColor={colors.border}
      title=" dmesg -w "
      titleColor={colors.faint}
      paddingX={1}
      flexShrink={0}
    >
      {system.log.slice(-9).map((line, index) => (
        <text key={index} fg={colors.faint} wrapMode="none" truncate>
          {line}
        </text>
      ))}
    </box>
  );

  const scrollBody = (
    <scrollbox
      flexGrow={1}
      focusable={false}
      scrollY
      scrollX={false}
      paddingRight={1}
      verticalScrollbarOptions={scrollbarOptions}
    >
      <box flexDirection="column" gap={1}>
        {header}
        {fetchPanel}
        {resourcePanel}
        {procPanel}
        {logPanel}
      </box>
    </scrollbox>
  );

  return (
    <Layout
      title="LARP"
      subtitle="bieve's Arch Rice Preview"
      hints={
        roomy
          ? "space pause · r reroll · esc back · q quit"
          : "space pause · r reroll · esc back"
      }
      message={
        notice ??
        (running
          ? "fake neofetch. fake htop. real vibes."
          : "paused. go touch grass.")
      }
      tone={running ? "muted" : "accent"}
    >
      {roomy ? (
        <box flexDirection="column" flexGrow={1} gap={1}>
          {header}
          <box flexDirection="row" gap={1}>
            {fetchPanel}
            {resourcePanel}
          </box>
          <box flexDirection="row" flexGrow={1} gap={1}>
            {procPanel}
            <box flexDirection="column" width={58}>
              {logPanel}
            </box>
          </box>
        </box>
      ) : (
        scrollBody
      )}
    </Layout>
  );
}
