export const colors = {
  black: "#000000",
  white: "#FFFFFF",
  gray100: "#F5F5F5",
  gray300: "#D4D4D4",
  gray500: "#737373",
  gray700: "#404040",
} as const;

export const spacing = {
  xs: 8,
  sm: 16,
  md: 24,
  lg: 40,
  xl: 64,
} as const;

export const borderRadius = 2 as const;
export const borderWidth = 1 as const;

export type Colors = typeof colors;
export type Spacing = typeof spacing;
