import { useColorScheme } from "react-native";

import { darkColors, lightColors, minTouchTarget, radius, spacing, typography } from "./tokens";

/** Current theme, following the system light/dark setting. */
export function useTheme() {
  const scheme = useColorScheme();
  const dark = scheme === "dark";
  return {
    dark,
    colors: dark ? darkColors : lightColors,
    spacing,
    radius,
    typography,
    minTouchTarget,
  };
}

export type Theme = ReturnType<typeof useTheme>;
