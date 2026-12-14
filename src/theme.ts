export const colors = {
  accent: "#ffffff",
  accentSoft: "#c8c8c8",
  border: "#303030",
  text: "#dcdcdc",
  muted: "#9a9a9a",
  faint: "#686868",
  selected: "#1d1d1d",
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
