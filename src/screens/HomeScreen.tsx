import { useKeyboard, useTerminalDimensions } from "@opentui/react";
import { Layout } from "../components/Layout.tsx";
import { colors } from "../theme.ts";
import type { ScreenId } from "../types.ts";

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

interface HomeScreenProps {
  selected: number;
  onSelect: (index: number) => void;
  onOpen: (screen: FeatureId) => void;
  onQuit: () => void;
}

export function HomeScreen({
  selected,
  onSelect,
  onOpen,
  onQuit,
}: HomeScreenProps) {
  const { width } = useTerminalDimensions();
  const stacked = width < 52;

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

              return (
                <box
                  key={feature.id}
                  flexGrow={1}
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
                />
              );
            })}
          </box>
        ))}
      </box>
    </Layout>
  );
}
