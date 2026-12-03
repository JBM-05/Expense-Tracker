/**
 * Design tokens from the PocketWise Figma "Foundations" page.
 * Every text/background pair below is meant to meet WCAG AA (4.5:1 for body text);
 * re-check with a contrast tool when a value changes.
 */
import { Platform } from "react-native";

const palette = {
  teal950: "#042F2E",
  teal700: "#0F766E",
  teal400: "#2DD4BF",
  slate50: "#F8FAFC",
  slate200: "#E2E8F0",
  slate400: "#94A3B8",
  slate600: "#475569",
  slate800: "#1E293B",
  slate900: "#0F172A",
  slate950: "#020617",
  white: "#FFFFFF",
  amber700: "#B45309",
  amber400: "#FBBF24",
  red700: "#B91C1C",
  red400: "#F87171",
} as const;

export type ColorTokens = {
  primary: string;
  onPrimary: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  /** Early warning (80% of budget). Always pair with an icon and text. */
  warning: string;
  /** Over budget or destructive actions only. Always pair with an icon and text. */
  danger: string;
};

export const lightColors: ColorTokens = {
  primary: palette.teal700, // 5.5:1 with white text
  onPrimary: palette.white,
  background: palette.slate50,
  surface: palette.white,
  text: palette.slate900, // 17:1 on background
  textMuted: palette.slate600,
  border: palette.slate200,
  warning: palette.amber700,
  danger: palette.red700,
};

export const darkColors: ColorTokens = {
  primary: palette.teal400,
  onPrimary: palette.teal950,
  background: palette.slate950,
  surface: palette.slate900,
  text: palette.slate50,
  textMuted: palette.slate400,
  border: palette.slate800,
  warning: palette.amber400,
  danger: palette.red400,
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

/** Type ramp in points; the platform system font (SF Pro / Roboto) is used. Scales with Dynamic Type. */
export const typography = {
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: "700" },
  title: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: "700" },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: "600" },
  body: { fontSize: 17, lineHeight: 22, fontWeight: "400" },
  subhead: { fontSize: 15, lineHeight: 20, fontWeight: "400" },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: "400" },
} as const;

export type TypographyVariant = keyof typeof typography;

/** Minimum touch target: 44 pt (Apple HIG) / 48 dp (Android). */
export const minTouchTarget = Platform.OS === "ios" ? 44 : 48;
