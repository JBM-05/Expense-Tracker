import type { ReactNode } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { IconBadge } from "./card";
import type { IconName } from "./icons";
import { Text } from "./text";

export type ExpenseRowProps = {
  icon: IconName;
  iconColor: string;
  title: string;
  /** "Food · Today, 1:20 PM". */
  subtitle: string;
  /** "−18.50 LYD": spending is neutral text with a minus sign; red is kept for over-budget. */
  amount: string;
  onPress?: () => void;
  /** Extra screen-reader actions, e.g. Delete for the swipe action. */
  accessibilityActions?: { name: string; label: string }[];
  onAccessibilityAction?: (name: string) => void;
  trailing?: ReactNode;
};

/** Figma Expense Row: category badge, note and meta, amount. Min height 64. */
export function ExpenseRow({ icon, iconColor, title, subtitle, amount, onPress, accessibilityActions, onAccessibilityAction }: ExpenseRowProps) {
  const { colors, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={`${title}, ${subtitle}, ${amount}`}
      accessibilityActions={accessibilityActions}
      onAccessibilityAction={(event) => onAccessibilityAction?.(event.nativeEvent.actionName)}
      onPress={onPress}
      disabled={!onPress}
      android_ripple={{ color: colors.border }}
      style={({ pressed }) => [
        styles.row,
        { gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, backgroundColor: colors.surface },
        pressed && Platform.OS === "ios" && { backgroundColor: colors.surfaceSubtle },
      ]}
    >
      <IconBadge icon={icon} color={iconColor} />
      <View style={styles.text}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="footnote" color="textMuted" numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <Text variant="bodyStrong">{amount}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", minHeight: 64 },
  text: { flex: 1, gap: 2 },
});
