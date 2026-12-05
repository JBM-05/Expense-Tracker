import { StyleSheet, View } from "react-native";

import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme/use-theme";

import type { WeekBar } from "../model/report-display";

const MAX_BAR_HEIGHT = 96;

/**
 * Figma D2 weekly bars. Each week is read as "Week 1, 96 LYD"; the bar height only
 * repeats the number. A week with no spending has no bar, only its "0 LYD" label.
 */
export function WeeklyBars({ bars, color }: { bars: WeekBar[]; color: string }) {
  const { spacing } = useTheme();
  return (
    <Card style={[styles.card, { gap: spacing.md, paddingHorizontal: 20, paddingVertical: spacing.lg }]}>
      {bars.map((bar) => (
        <View key={bar.week} accessible accessibilityLabel={`${bar.label}, ${bar.amount}`} style={[styles.column, { gap: 6 }]}>
          <Text variant="label" color="textMuted" numberOfLines={1}>
            {bar.amount}
          </Text>
          {bar.ratio > 0 ? <View style={[styles.bar, { height: Math.max(4, Math.round(bar.ratio * MAX_BAR_HEIGHT)), backgroundColor: color }]} /> : null}
          <Text variant="footnote" color="textMuted" numberOfLines={1}>
            {bar.label}
          </Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "flex-end" },
  column: { flex: 1, alignItems: "center" },
  bar: { width: 40, borderRadius: 6 },
});
