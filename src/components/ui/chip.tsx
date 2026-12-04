import { Platform, Pressable, StyleSheet } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import { Text } from "./text";

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /**
   * "radio" for one-of-many (category picker), "checkbox" for multi-select filters,
   * "button" for a chip that opens something (the Expenses month chip opens the filter sheet).
   */
  role?: "radio" | "checkbox" | "button";
};

/** Figma Chip. The selected state adds a check icon, so it never relies on color alone. */
export function Chip({ label, selected, onPress, role = "checkbox" }: ChipProps) {
  const { colors, radius, spacing, minTouchTarget } = useTheme();

  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={role === "radio" ? { selected } : role === "checkbox" ? { checked: selected } : undefined}
      onPress={onPress}
      hitSlop={{ top: (minTouchTarget - 40) / 2, bottom: (minTouchTarget - 40) / 2 }}
      android_ripple={{ color: colors.border, foreground: true }}
      style={({ pressed }) => [
        styles.chip,
        {
          gap: spacing.sm,
          paddingHorizontal: spacing.lg,
          borderRadius: radius.pill,
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed && Platform.OS === "ios" ? 0.7 : 1,
        },
      ]}
    >
      {selected && role !== "button" ? <Icon name="checkCircle" color={colors.onPrimary} size={16} /> : null}
      <Text variant="callout" style={{ color: selected ? colors.onPrimary : colors.text }}>
        {label}
      </Text>
      {role === "button" ? <Icon name="chevronDown" color={selected ? colors.onPrimary : colors.text} size={16} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 40, flexDirection: "row", alignItems: "center", borderWidth: 1, overflow: "hidden" },
});
