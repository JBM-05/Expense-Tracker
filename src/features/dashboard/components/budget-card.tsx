import { StyleSheet, View } from "react-native";

import { ProgressBar } from "@/components/ui/progress";
import { Text } from "@/components/ui/text";
import { monthName } from "@/lib/date";
import { budgetProgress, formatAmount, formatAmountNumber } from "@/lib/money";
import { useTheme } from "@/theme/use-theme";

type BudgetCardProps = {
  month: string;
  budgetMinor: number;
  spentMinor: number;
  currency: string;
  daysLeft: number;
};

/**
 * Figma Budget Card: money LEFT is the hero (positive framing). Over budget (F2)
 * it turns red and says "35.00 LYD over" in words, so colour is never the only cue.
 * The progress bar has a text equivalent in the detail line, which is also its accessible label.
 */
export function BudgetCard({ month, budgetMinor, spentMinor, currency, daysLeft }: BudgetCardProps) {
  const { colors, radius, spacing, dark } = useTheme();
  const { leftMinor, spentRatio } = budgetProgress(budgetMinor, spentMinor);
  const over = leftMinor < 0;
  const ratio = Number.isFinite(spentRatio) ? spentRatio : 1;
  const percent = Math.round(ratio * 100);
  const detail = `${formatAmountNumber(spentMinor, currency)} of ${formatAmount(budgetMinor, currency, { trimWhole: true })} spent · ${percent}% · ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
  const caption = over ? `Over budget in ${monthName(month)}` : `Left to spend in ${monthName(month)}`;
  const remaining = over ? `${formatAmount(-leftMinor, currency)} over` : formatAmount(leftMinor, currency);
  // White on dark-mode red fails contrast, so dark mode uses the danger surface with red text.
  const background = over ? (dark ? colors.dangerSurface : colors.danger) : colors.primary;
  const foreground = over && dark ? colors.danger : colors.onPrimary;

  return (
    <View
      accessible
      accessibilityLabel={`${caption}: ${remaining}. ${detail}.`}
      style={[styles.card, { backgroundColor: background, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md }]}
    >
      <Text variant="callout" style={{ color: foreground }}>
        {caption}
      </Text>
      <Text variant="amount" style={{ color: foreground }} adjustsFontSizeToFit numberOfLines={1}>
        {remaining}
      </Text>
      <ProgressBar
        ratio={ratio}
        accessibilityLabel={detail}
        // 28% of the on-brand colour, as in the design.
        trackColor={`${foreground}47`}
        fillColor={foreground}
      />
      <Text variant="footnote" style={{ color: foreground }}>
        {detail}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignSelf: "stretch" },
});
