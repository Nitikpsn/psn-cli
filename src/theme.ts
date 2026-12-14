
export const colors = {
  accent: "#7aa2f7",
  accentSoft: "#bb9af7",
  border: "#334155",
  text: "#e2e8f0",
  muted: "#64748b",
  faint: "#475569",
  selected: "#1e293b",
  danger: "#f87171",
  warning: "#fbbf24",
  success: "#4ade80",
} as const;

export const scrollbarOptions = {
  showArrows: false,
  trackOptions: {
    foregroundColor: colors.faint,
    backgroundColor: colors.selected,
  },
};
