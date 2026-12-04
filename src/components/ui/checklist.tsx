import { StyleSheet, View } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import { Text } from "./text";

type ChecklistProps = {
  /** Read before the items, e.g. "Password rules". */
  label: string;
  items: readonly { label: string; met: boolean }[];
};

/**
 * Figma Password Rules: a live checklist. Met items show a check icon AND change
 * colour; unmet items show an empty circle. Each item is read as "met" or "not met".
 */
export function Checklist({ label, items }: ChecklistProps) {
  const { colors, spacing } = useTheme();
  return (
    <View accessibilityLabel={label} style={{ gap: 6 }}>
      {items.map((item) => (
        <View
          key={item.label}
          accessible
          accessibilityLabel={`${item.label}, ${item.met ? "met" : "not met"}`}
          style={[styles.row, { gap: spacing.sm }]}
        >
          <Icon name={item.met ? "checkCircle" : "circle"} color={item.met ? colors.success : colors.textMuted} size={16} />
          <Text variant="footnote" style={{ color: item.met ? colors.success : colors.textMuted }}>
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
});
