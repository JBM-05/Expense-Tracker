import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import type { IconName } from "./icons";
import { Text } from "./text";

type EmptyStateProps = {
  icon?: IconName;
  title: string;
  message: string;
  /** Optional next step, so an empty or error state is never a dead end. */
  action?: ReactNode;
};

/** Empty, no-results and error states (Figma C3, C6, F4): icon halo, title, message, next action. */
export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  const { colors, spacing } = useTheme();
  return (
    <View style={[styles.container, { gap: spacing.sm, paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg }]}>
      {icon ? (
        <View style={[styles.halo, { backgroundColor: colors.primarySubtle, marginBottom: spacing.sm }]}>
          <Icon name={icon} color={colors.primaryText} size={28} />
        </View>
      ) : null}
      <Text variant="headline" accessibilityRole="header" style={styles.center}>
        {title}
      </Text>
      <Text variant="subhead" color="textMuted" style={styles.center}>
        {message}
      </Text>
      {action ? <View style={{ marginTop: spacing.md }}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center" },
  center: { textAlign: "center" },
  halo: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center" },
});
