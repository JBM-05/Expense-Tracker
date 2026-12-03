import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Text } from "./text";

type EmptyStateProps = {
  title: string;
  message: string;
  /** Optional next step, so an empty or error state is never a dead end. */
  action?: ReactNode;
};

export function EmptyState({ title, message, action }: EmptyStateProps) {
  const { spacing } = useTheme();
  return (
    <View style={[styles.container, { gap: spacing.sm, paddingVertical: spacing.xxl }]}>
      <Text variant="headline" accessibilityRole="header" style={styles.center}>
        {title}
      </Text>
      <Text variant="subhead" color="textMuted" style={styles.center}>
        {message}
      </Text>
      {action ? <View style={{ marginTop: spacing.md, alignSelf: "stretch" }}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center" },
  center: { textAlign: "center" },
});
