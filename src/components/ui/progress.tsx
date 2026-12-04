import { StyleSheet, View } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Text } from "./text";

type ProgressBarProps = {
  /** Share filled, 0–1 (values above 1 show a full bar). */
  ratio: number;
  /** Text equivalent read by screen readers, e.g. "62% of budget spent". */
  accessibilityLabel: string;
  trackColor: string;
  fillColor: string;
  height?: number;
};

/** Thin rounded bar (Budget Card progress). Always paired with visible text that says the same. */
export function ProgressBar({ ratio, accessibilityLabel, trackColor, fillColor, height = 8 }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, ratio));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[styles.track, { height, backgroundColor: trackColor, borderRadius: height }]}
    >
      <View style={{ width: `${clamped * 100}%`, height, backgroundColor: fillColor, borderRadius: height }} />
    </View>
  );
}

type StepIndicatorProps = { step: number; total: number };

/** Figma Step Indicator: "Step 2 of 3" text plus bars. The text is always shown. */
export function StepIndicator({ step, total }: StepIndicatorProps) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }} accessible accessibilityLabel={`Step ${step} of ${total}`}>
      <Text variant="label" color="primaryText">{`Step ${step} of ${total}`}</Text>
      <View style={[styles.bars, { gap: 6 }]}>
        {Array.from({ length: total }, (_, index) => (
          <View key={index} style={[styles.bar, { backgroundColor: index < step ? colors.primary : colors.border }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { overflow: "hidden", width: "100%" },
  bars: { flexDirection: "row" },
  bar: { flex: 1, height: 4, borderRadius: 2 },
});
