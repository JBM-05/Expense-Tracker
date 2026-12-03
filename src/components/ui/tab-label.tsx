import { Text, type ColorValue } from "react-native";

/**
 * Tab bar label. Its scaling is capped because the tab bar has a fixed height;
 * at 200% text the label would cover the icon. iOS does the same with its own
 * tab bars, and screen content still scales fully.
 */
export function TabLabel({ color, children }: { color: ColorValue; children: string }) {
  return (
    <Text maxFontSizeMultiplier={1.3} numberOfLines={1} style={{ color, fontSize: 12, fontWeight: "500" }}>
      {children}
    </Text>
  );
}
