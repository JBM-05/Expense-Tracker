import { Platform, Pressable, StyleSheet, type ColorValue } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import type { IconName } from "./icons";

type IconButtonProps = {
  icon: IconName;
  /** Required: an icon alone has no accessible name. */
  accessibilityLabel: string;
  onPress: () => void;
  /** "filled" is the round brand button (Expenses "+"); "tinted" a soft circle (Home bell). */
  appearance?: "plain" | "filled" | "tinted";
  color?: ColorValue;
  size?: number;
};

/** Icon-only button with a full 44 pt / 48 dp touch target. */
export function IconButton({ icon, accessibilityLabel, onPress, appearance = "plain", color, size = 22 }: IconButtonProps) {
  const { colors, minTouchTarget } = useTheme();
  const background = appearance === "filled" ? colors.primary : appearance === "tinted" ? colors.surface : "transparent";
  const tint = color ?? (appearance === "filled" ? colors.onPrimary : colors.text);
  // Figma: 44 pt circles; on Android the hit slop still makes the target 48 dp.
  const diameter = appearance === "plain" ? minTouchTarget : 44;
  const slop = (minTouchTarget - diameter) / 2;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={slop > 0 ? slop : undefined}
      android_ripple={{ color: colors.border, borderless: true }}
      style={({ pressed }) => [
        styles.base,
        {
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          backgroundColor: background,
          borderColor: colors.border,
          borderWidth: appearance === "tinted" ? 1 : 0,
          opacity: pressed && Platform.OS === "ios" ? 0.6 : 1,
        },
      ]}
    >
      <Icon name={icon} color={tint} size={size} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center" },
});
