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
  /** Full-screen states (Figma C3, C6, F4): bigger halo and Title/Medium heading. */
  large?: boolean;
  /** "neutral" grey halo for errors (F4); "brand" teal halo for empty and no-results states. */
  tone?: "brand" | "neutral";
};

/** Empty, no-results and error states (Figma C3, C6, F4): icon halo, title, message, next action. */
export function EmptyState({ icon, title, message, action, large = false, tone = "brand" }: EmptyStateProps) {
  const { colors, spacing } = useTheme();
  return (
    <View style={[styles.container, { gap: spacing.sm, paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg }]}>
      {icon ? (
        <View style={[styles.halo, large && styles.haloLarge, { backgroundColor: tone === "brand" ? colors.primarySubtle : colors.surfaceSubtle, marginBottom: spacing.sm }]}>
          <Icon name={icon} color={tone === "brand" ? colors.primaryText : colors.textMuted} size={large ? 40 : 28} />
        </View>
      ) : null}
      <Text variant={large ? "title3" : "headline"} accessibilityRole="header" style={styles.center}>
        {title}
      </Text>
      <Text variant={large ? "body" : "subhead"} color="textMuted" style={styles.center}>
        {message}
      </Text>
      {action ? <View style={[large && styles.stretch, { marginTop: spacing.md }]}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center" },
  center: { textAlign: "center" },
  halo: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center" },
  haloLarge: { width: 88, height: 88, borderRadius: 44 },
  stretch: { alignSelf: "stretch" },
});
