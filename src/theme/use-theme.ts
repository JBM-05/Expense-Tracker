import { useColorScheme } from "react-native";

import { useAppearanceOverride } from "./appearance";
import {
  darkCategoryColors,
  darkColors,
  lightCategoryColors,
  lightColors,
  minTouchTarget,
  radius,
  spacing,
  typography,
} from "./tokens";

/** Current theme, following the system light/dark setting (or the dev override). */
export function useTheme() {
  const scheme = useColorScheme();
  const override = useAppearanceOverride();
  const dark = (override ?? scheme) === "dark";
  return {
    dark,
    colors: dark ? darkColors : lightColors,
    categoryColors: dark ? darkCategoryColors : lightCategoryColors,
    spacing,
    radius,
    typography,
    minTouchTarget,
  };
}

export type Theme = ReturnType<typeof useTheme>;
