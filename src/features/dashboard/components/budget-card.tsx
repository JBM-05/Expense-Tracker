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
 * Figma Budget Card: money LEFT is the hero (positive framing). The progress bar
 * has a text equivalent in the detail line, which is also its accessible label.
 */
export function BudgetCard({ month, budgetMinor, spentMinor, currency, daysLeft }: BudgetCardProps) {
  const { colors, radius, spacing } = useTheme();
  const { leftMinor, spentRatio } = budgetProgress(budgetMinor, spentMinor);
  const ratio = Number.isFinite(spentRatio) ? spentRatio : 1;
  const percent = Math.round(ratio * 100);
  const detail = `${formatAmountNumber(spentMinor, currency)} of ${formatAmount(budgetMinor, currency, { trimWhole: true })} spent · ${percent}% · ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
  const caption = `Left to spend in ${monthName(month)}`;
  const remaining = formatAmount(leftMinor, currency, { sign: "auto" });

  return (
    <View
      accessible
      accessibilityLabel={`${caption}: ${remaining}. ${detail}.`}
      style={[styles.card, { backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md }]}
    >
      <Text variant="callout" style={{ color: colors.onPrimary }}>
        {caption}
      </Text>
      <Text variant="amount" style={{ color: colors.onPrimary }} adjustsFontSizeToFit numberOfLines={1}>
        {remaining}
      </Text>
      <ProgressBar
        ratio={ratio}
        accessibilityLabel={detail}
        // 28% of the on-brand colour, as in the design.
        trackColor={`${colors.onPrimary}47`}
        fillColor={colors.onPrimary}
      />
      <Text variant="footnote" style={{ color: colors.onPrimary }}>
        {detail}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignSelf: "stretch" },
});
