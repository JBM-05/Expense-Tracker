import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Text } from "./text";

type Tone = "info" | "warning" | "danger";

const ICONS: Record<Tone, SymbolViewProps["name"]> = {
  info: { ios: "wifi.slash", android: "wifi_off" },
  warning: { ios: "exclamationmark.triangle", android: "warning" },
  danger: { ios: "exclamationmark.octagon", android: "error" },
};

type BannerProps = { tone?: Tone; title: string; message?: string };

/** Status message. Meaning is carried by the icon and text, never by color alone. */
export function Banner({ tone = "info", title, message }: BannerProps) {
  const { colors, radius, spacing } = useTheme();
  const accent = tone === "info" ? colors.textMuted : colors[tone];

  return (
    <View
      accessible
      accessibilityRole={tone === "info" ? "summary" : "alert"}
      style={[styles.row, { gap: spacing.md, padding: spacing.md, borderRadius: radius.md, borderColor: accent, backgroundColor: colors.surface }]}
    >
      <SymbolView name={ICONS[tone]} tintColor={accent} size={22} />
      <View style={styles.text}>
        <Text variant="headline">{title}</Text>
        {message ? (
          <Text variant="subhead" color="textMuted">
            {message}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", borderWidth: 1 },
  text: { flex: 1, gap: 2 },
});
