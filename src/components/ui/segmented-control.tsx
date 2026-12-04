import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Text } from "./text";

type SegmentedControlProps<T extends string> = {
  /** Read by screen readers before the options, e.g. "Sort by". */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Figma Segmented Control: mutually exclusive options, the selected one raised on a card surface. */
export function SegmentedControl<T extends string>({ label, options, value, onChange }: SegmentedControlProps<T>) {
  const { colors, minTouchTarget, dark } = useTheme();

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.track, { backgroundColor: colors.surfaceSubtle }]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            hitSlop={{ top: (minTouchTarget - 36) / 2, bottom: (minTouchTarget - 36) / 2 }}
            style={[
              styles.segment,
              selected && [styles.selected, { backgroundColor: dark ? colors.border : colors.surface }],
            ]}
          >
            <Text variant="callout" style={{ color: selected ? colors.text : colors.textMuted }} numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: "row", gap: 2, padding: 3, borderRadius: 10 },
  segment: { flex: 1, minHeight: 36, alignItems: "center", justifyContent: "center", borderRadius: 8, paddingHorizontal: 8 },
  selected: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
});
