import type { ReactNode } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { useLargeText } from "@/theme/use-large-text";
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

/**
 * Figma Expense Row: category badge, note and meta, amount. Min height 64.
 * At large text sizes the amount moves under the note so the note is not cut to a few letters.
 */
export function ExpenseRow({ icon, iconColor, title, subtitle, amount, onPress, accessibilityActions, onAccessibilityAction }: ExpenseRowProps) {
  const { colors, spacing } = useTheme();
  const stacked = useLargeText();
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
        <Text variant="bodyStrong" numberOfLines={stacked ? 2 : 1}>
          {title}
        </Text>
        <Text variant="footnote" color="textMuted" numberOfLines={stacked ? 2 : 1}>
          {subtitle}
        </Text>
        {stacked ? <Text variant="bodyStrong">{amount}</Text> : null}
      </View>
      {stacked ? null : <Text variant="bodyStrong">{amount}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", minHeight: 64 },
  text: { flex: 1, gap: 2 },
});
