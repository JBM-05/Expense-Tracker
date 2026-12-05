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
  /**
   * "inline": inside a card (dashboard, reports).
   * "screen": a full-screen no-results or error state (Figma C3, F4): 80 halo, 36 icon.
   * "hero": the first-run empty screen (Figma C6): 96 halo, 44 icon, centred vertically.
   */
  size?: "inline" | "screen" | "hero";
  /** "neutral" grey halo for errors (F4); "brand" teal halo for empty and no-results states. */
  tone?: "brand" | "neutral";
};

const HALO = { inline: { box: 64, icon: 28 }, screen: { box: 80, icon: 36 }, hero: { box: 96, icon: 44 } } as const;

/** Empty, no-results and error states (Figma C3, C6, F4): icon halo, title, message, next action. */
export function EmptyState({ icon, title, message, action, size = "inline", tone = "brand" }: EmptyStateProps) {
  const { colors, spacing } = useTheme();
  const inline = size === "inline";
  const halo = HALO[size];
  return (
    <View
      style={[
        styles.container,
        size === "hero" && styles.centred,
        // Figma: 12 between every item in the full-screen states.
        { gap: inline ? spacing.sm : spacing.md, paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg },
      ]}
    >
      {icon ? (
        <View
          style={[
            styles.halo,
            { width: halo.box, height: halo.box, borderRadius: halo.box / 2 },
            { backgroundColor: tone === "brand" ? colors.primarySubtle : colors.surfaceSubtle, marginBottom: inline ? spacing.sm : 0 },
          ]}
        >
          <Icon name={icon} color={tone === "brand" ? colors.primaryText : colors.textMuted} size={halo.icon} />
        </View>
      ) : null}
      <Text variant={inline ? "headline" : "title3"} accessibilityRole="header" style={styles.center}>
        {title}
      </Text>
      <Text variant={inline ? "subhead" : "body"} color="textMuted" style={styles.center}>
        {message}
      </Text>
      {action ? <View style={[!inline && styles.stretch, inline && { marginTop: spacing.md }]}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center" },
  centred: { flexGrow: 1, justifyContent: "center" },
  center: { textAlign: "center" },
  halo: { alignItems: "center", justifyContent: "center" },
  stretch: { alignSelf: "stretch" },
});
