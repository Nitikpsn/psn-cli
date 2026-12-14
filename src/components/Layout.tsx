import { TextAttributes } from "@opentui/core";
import type { ReactNode } from "react";
import { colors } from "../theme.ts";

type Tone = "muted" | "accent" | "success" | "danger";

const toneColor: Record<Tone, string> = {
  muted: colors.faint,
  accent: colors.accent,
  success: colors.success,
  danger: colors.danger,
};

interface LayoutProps {
  title: string;
  subtitle?: string;
  hints: string;
  message?: string | null;
  tone?: Tone;
  children: ReactNode;
}

// Shared window chrome: breadcrumb header, page body, and a two-line footer
// with keyboard hints plus a status message.
export function Layout({
  title,
  subtitle,
  hints,
  message,
  tone = "muted",
  children,
}: LayoutProps) {
  return (
    <box
      flexDirection="column"
      flexGrow={1}
      border
      borderStyle="rounded"
      borderColor={colors.border}
      paddingX={2}
      paddingY={1}
      gap={1}
    >
      <box
        flexDirection="row"
        flexShrink={0}
        justifyContent="space-between"
        gap={1}
      >
        <box flexDirection="row" flexShrink={1}>
          <text fg={colors.accent} attributes={TextAttributes.BOLD}>
            psn-cli
          </text>
          <text fg={colors.faint}>{"  ›  "}</text>
          <text fg={colors.text} attributes={TextAttributes.BOLD}>
            {title}
          </text>
        </box>
        {subtitle ? (
          <text fg={colors.muted} wrapMode="none" truncate>
            {subtitle}
          </text>
        ) : null}
      </box>

      <box flexDirection="column" flexGrow={1} minHeight={0}>
        {children}
      </box>

      <box flexDirection="column" height={message ? 2 : 1} flexShrink={0}>
        <text fg={colors.faint} wrapMode="none" truncate>
          {hints}
        </text>
        {message ? (
          <text fg={toneColor[tone]} wrapMode="none" truncate>
            {message}
          </text>
        ) : null}
      </box>
    </box>
  );
}
