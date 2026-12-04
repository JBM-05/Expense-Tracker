import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import type { ColorTokens } from "@/theme/tokens";
import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import type { IconName } from "./icons";
import { Text } from "./text";

export type BannerTone = "warning" | "danger" | "offline" | "success";

const TONES: Record<BannerTone, { icon: IconName; title: keyof ColorTokens; surface: keyof ColorTokens }> = {
  warning: { icon: "alertTriangle", title: "warning", surface: "warningSurface" },
  danger: { icon: "alertCircle", title: "danger", surface: "dangerSurface" },
  offline: { icon: "wifiOff", title: "textMuted", surface: "surfaceSubtle" },
  success: { icon: "checkCircle", title: "primaryText", surface: "primarySubtle" },
};

type BannerProps = { tone: BannerTone; title: string; message?: string; action?: ReactNode };

/** Figma Banner. Meaning is carried by the icon and the title text, never by color alone. */
export function Banner({ tone, title, message, action }: BannerProps) {
  const { colors, radius, spacing } = useTheme();
  const style = TONES[tone];

  return (
    <View
      accessible={!action}
      accessibilityRole={tone === "offline" || tone === "success" ? "summary" : "alert"}
      style={[
        styles.row,
        { gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: radius.md, backgroundColor: colors[style.surface] },
      ]}
    >
      <View style={styles.icon}>
        <Icon name={style.icon} color={colors[style.title]} size={20} />
      </View>
      <View style={styles.text}>
        <Text variant="bodyStrong" color={style.title}>
          {title}
        </Text>
        {message ? <Text variant="footnote">{message}</Text> : null}
        {action}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start" },
  icon: { paddingTop: 1 },
  text: { flex: 1, gap: 2 },
});
