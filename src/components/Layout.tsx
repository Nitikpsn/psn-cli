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

// Bare window chrome: a breadcrumb, a rule, the page, and a quiet footer.
// No outer frame, so the terminal itself is the window.
export function Layout({
  title,
  subtitle,
  hints,
  message,
  tone = "muted",
  children,
}: LayoutProps) {
  return (
    <box flexDirection="column" flexGrow={1} paddingX={2} paddingY={1}>
      <box
        flexDirection="row"
        flexShrink={0}
        justifyContent="space-between"
        alignItems="center"
        gap={2}
        paddingBottom={1}
        border={["bottom"]}
        borderColor={colors.border}
      >
        <box flexDirection="row" gap={1} flexShrink={1}>
          <text fg={colors.accent} attributes={TextAttributes.BOLD}>
            psn
          </text>
          <text fg={colors.faint}>/</text>
          <text fg={colors.text} attributes={TextAttributes.BOLD}>
            {title.toLowerCase()}
          </text>
        </box>
        {subtitle ? (
          <text fg={colors.faint} wrapMode="none" truncate>
            {subtitle.toLowerCase()}
          </text>
        ) : null}
      </box>

      <box flexDirection="column" flexGrow={1} minHeight={0} paddingTop={1}>
        {children}
      </box>

      <box
        flexDirection="column"
        flexShrink={0}
        paddingTop={1}
        border={["top"]}
        borderColor={colors.border}
      >
        {message ? (
          <text fg={toneColor[tone]} wrapMode="none" truncate>
            {message}
          </text>
        ) : null}
        <text fg={colors.faint} wrapMode="none" truncate>
          {hints}
        </text>
      </box>
    </box>
  );
}
