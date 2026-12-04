import { useWindowDimensions } from "react-native";

/**
 * Text scale (system font size) from which side-by-side layouts stack instead,
 * so labels are not cut to a few letters (HIG and Material large-text guidance).
 */
export const LARGE_TEXT_FONT_SCALE = 1.5;

/** True when the user's text size is large enough that rows should stack. */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale >= LARGE_TEXT_FONT_SCALE;
}
