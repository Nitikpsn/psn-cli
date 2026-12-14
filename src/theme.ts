
export const colors = {
  accent: "#ffffff",
  accentSoft: "#bdbdbd",
  border: "#3a3a3a",
  text: "#e0e0e0",
  muted: "#9a9a9a",
  faint: "#6b6b6b",
  selected: "#262626",
  danger: "#ffffff",
  warning: "#bdbdbd",
  success: "#d6d6d6",
} as const;

export const scrollbarOptions = {
  showArrows: false,
  trackOptions: {
    foregroundColor: colors.faint,
    backgroundColor: colors.selected,
  },
};
