/**
 * Design tokens from the PocketWise Figma "Foundations" page (light and dark
 * variable modes). Every text/background pair below is meant to meet WCAG AA
 * (4.5:1 for body text, 3:1 for input borders and large text); re-check with a
 * contrast tool when a value changes.
 */
import { Platform } from "react-native";

/** Mirrors contracts/categories (theme may not import outside src/theme). */
type CategoryKey = "food" | "transport" | "books" | "fun" | "bills" | "other";

const palette = {
  teal950: "#042F2E",
  teal700: "#0F766E",
  teal600: "#0D9488",
  teal400: "#2DD4BF",
  teal300: "#5EEAD4",
  teal50: "#F0FDFA",
  slate50: "#F8FAFC",
  slate100: "#F1F5F9",
  slate200: "#E2E8F0",
  slate400: "#94A3B8",
  slate500: "#64748B",
  slate600: "#475569",
  slate700: "#334155",
  slate800: "#1E293B",
  slate900: "#0F172A",
  slate950: "#020617",
  white: "#FFFFFF",
  amber950: "#451A03",
  amber700: "#B45309",
  amber300: "#FCD34D",
  amber100: "#FEF3C7",
  red950: "#450A0A",
  red700: "#B91C1C",
  red300: "#FCA5A5",
  red100: "#FEE2E2",
  green700: "#15803D",
  green300: "#86EFAC",
} as const;

export type ColorTokens = {
  /** bg/brand: primary buttons, selected chips, the budget card. */
  primary: string;
  /** text/on-brand */
  onPrimary: string;
  /** text/brand: links, ghost buttons, brand-coloured text on surfaces. */
  primaryText: string;
  /** bg/brand-subtle: success banner, icon halos. */
  primarySubtle: string;
  /** bg/app */
  background: string;
  /** bg/card */
  surface: string;
  /** bg/subtle: search field, segmented control track, offline banner. */
  surfaceSubtle: string;
  /** text/primary */
  text: string;
  /** text/secondary */
  textMuted: string;
  /** border/default: card and chip outlines, dividers. */
  border: string;
  /** border/strong: secondary button outline, sheet grabber. */
  borderStrong: string;
  /** Text field outline. Darker than Figma's border/default so the field edge meets 3:1 (WCAG 1.4.11). */
  borderInput: string;
  /** border/focus: 2 px outline of the focused field. */
  borderFocus: string;
  /** Early warning (80% of budget). Always pair with an icon and text. */
  warning: string;
  warningSurface: string;
  /** Over budget or destructive actions only. Always pair with an icon and text. */
  danger: string;
  dangerSurface: string;
  /** action/danger: fill behind white text (over-budget card, swipe Delete). Same in both modes. */
  dangerAction: string;
  /** Text and icons on dangerAction. */
  onDangerAction: string;
  /** Met password rules. Always pair with an icon. */
  success: string;
  /** Dim layer behind sheets and dialogs. */
  scrim: string;
};

export const lightColors: ColorTokens = {
  primary: palette.teal700, // 5.5:1 with white text
  onPrimary: palette.white,
  primaryText: palette.teal700,
  primarySubtle: palette.teal50,
  background: palette.slate50,
  surface: palette.white,
  surfaceSubtle: palette.slate100,
  text: palette.slate900, // 17:1 on background
  textMuted: palette.slate600,
  border: palette.slate200,
  borderStrong: palette.slate400,
  borderInput: palette.slate500,
  borderFocus: palette.teal600,
  warning: palette.amber700,
  warningSurface: palette.amber100,
  danger: palette.red700,
  dangerSurface: palette.red100,
  dangerAction: palette.red700, // 6.5:1 with white text
  onDangerAction: palette.white,
  success: palette.green700,
  scrim: "rgba(15, 23, 42, 0.4)",
};

export const darkColors: ColorTokens = {
  primary: palette.teal400,
  onPrimary: palette.teal950,
  primaryText: palette.teal300,
  primarySubtle: palette.teal950,
  background: palette.slate950,
  surface: palette.slate900,
  surfaceSubtle: palette.slate800,
  text: palette.slate50,
  textMuted: palette.slate400,
  border: palette.slate700,
  borderStrong: palette.slate500,
  borderInput: palette.slate500,
  borderFocus: palette.teal300,
  warning: palette.amber300,
  warningSurface: palette.amber950,
  danger: palette.red300,
  dangerSurface: palette.red950,
  dangerAction: palette.red700,
  onDangerAction: palette.white,
  success: palette.green300,
  scrim: "rgba(2, 6, 23, 0.6)",
};

/**
 * Category colours (Figma category/*). They fill the circle behind the
 * category icon (text/on-brand: white in light, teal950 in dark); the category name next to it carries the meaning.
 */
export const lightCategoryColors: Record<CategoryKey, string> = {
  food: palette.teal600,
  transport: "#6366F1",
  books: "#F97316",
  fun: "#DB2777",
  bills: "#0284C7",
  other: palette.slate500,
};

export const darkCategoryColors: Record<CategoryKey, string> = {
  ...lightCategoryColors,
  food: palette.teal400,
  other: palette.slate400,
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

/**
 * Type ramp in points from Figma; the platform system font (SF Pro / Roboto)
 * replaces Inter, which Figma only uses as a stand-in. Scales with Dynamic Type.
 */
export const typography = {
  /** Display/Amount */
  amount: { fontSize: 40, lineHeight: 48, fontWeight: "700" },
  /** Title/Large */
  title: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
  /** Title/Medium */
  title3: { fontSize: 20, lineHeight: 26, fontWeight: "600" },
  /** Headline */
  headline: { fontSize: 17, lineHeight: 22, fontWeight: "600" },
  /** Body */
  body: { fontSize: 16, lineHeight: 22, fontWeight: "400" },
  /** Body/Strong */
  bodyStrong: { fontSize: 16, lineHeight: 22, fontWeight: "500" },
  /** Callout */
  callout: { fontSize: 15, lineHeight: 20, fontWeight: "500" },
  subhead: { fontSize: 15, lineHeight: 20, fontWeight: "400" },
  /** Caption */
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: "400" },
  /** Label/Small */
  label: { fontSize: 12, lineHeight: 16, fontWeight: "500" },
} as const;

export type TypographyVariant = keyof typeof typography;

/** Minimum touch target: 44 pt (Apple HIG) / 48 dp (Android). */
export const minTouchTarget = Platform.OS === "ios" ? 44 : 48;
