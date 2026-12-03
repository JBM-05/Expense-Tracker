import { Text as RNText, type TextProps as RNTextProps } from "react-native";

import type { ColorTokens, TypographyVariant } from "@/theme/tokens";
import { useTheme } from "@/theme/use-theme";

export type TextProps = RNTextProps & {
  variant?: TypographyVariant;
  color?: keyof ColorTokens;
};

const HEADING_VARIANTS: readonly TypographyVariant[] = ["largeTitle", "title", "title2"];

/** Themed text. Font scaling stays on so Dynamic Type / font size settings apply. */
export function Text({ variant = "body", color = "text", style, ...rest }: TextProps) {
  const theme = useTheme();
  return (
    <RNText
      accessibilityRole={HEADING_VARIANTS.includes(variant) ? "header" : undefined}
      {...rest}
      style={[theme.typography[variant], { color: theme.colors[color] }, style]}
    />
  );
}
