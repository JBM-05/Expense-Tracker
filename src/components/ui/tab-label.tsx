import { Platform, Text, type ColorValue } from "react-native";

/**
 * Height of the tab bar above the bottom inset: the Figma M3 navigation bar on
 * Android (F7, 80 dp) and the standard iOS tab bar (49 pt). Overlays such as the
 * snackbar sit 16 above it.
 */
export const TAB_BAR_HEIGHT = Platform.OS === "android" ? 80 : 49;

/**
 * Tab bar label (Figma Label/Small; SemiBold when active). Its scaling is capped
 * because the tab bar has a fixed height; at 200% text the label would cover the
 * icon. iOS does the same with its own tab bars, and screen content still scales fully.
 */
export function TabLabel({ color, focused, children }: { color: ColorValue; focused: boolean; children: string }) {
  return (
    <Text maxFontSizeMultiplier={1.3} numberOfLines={1} style={{ color, fontSize: 12, lineHeight: 16, fontWeight: focused ? "600" : "500" }}>
      {children}
    </Text>
  );
}
