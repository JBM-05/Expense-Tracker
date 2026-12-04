import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { CATEGORY_META } from "@/features/expenses/model/categories";
import { describeRequestError } from "@/lib/api/errors";
import { monthKeyOf, monthName } from "@/lib/date";
import { deviceTimeZone } from "@/lib/locale";
import { formatAmount, formatWholeAmount } from "@/lib/money";
import { useAppSelector } from "@/store/hooks";
import { useLargeText } from "@/theme/use-large-text";
import { useTheme } from "@/theme/use-theme";

import { useGetReportSummaryQuery } from "../api";
import { DonutChart } from "../components/donut-chart";
import { biggestCategorySentence, categoryShares } from "../model/report-display";

/**
 * Figma D1 Reports: this month's spending by category (donut plus a text legend
 * whose rows open the D2 drill-down), then the settings group passed in by the route.
 */
export function ReportsScreen({ settings }: { settings?: ReactNode }) {
  const router = useRouter();
  const { categoryColors, colors, spacing, minTouchTarget } = useTheme();
  // Large text: the legend goes under the donut so category names are not cut off.
  const stacked = useLargeText();
  const user = useAppSelector(selectCurrentUser);
  const currency = user?.currency ?? "LYD";
  const month = monthKeyOf(new Date(), user?.timeZone ?? deviceTimeZone());
  const summary = useGetReportSummaryQuery(month);

  const shares = categoryShares(summary.data?.byCategory ?? []);
  const sentence = biggestCategorySentence(shares, (category) => CATEGORY_META[category].label, "this month");

  const chart = () => {
    if (summary.isLoading) return <ActivityIndicator accessibilityLabel="Loading report" color={colors.primary} style={{ marginVertical: spacing.xl }} />;
    if (!summary.data) {
      return (
        <EmptyState
          icon="wifiOff"
          title="Couldn't load your report"
          message={describeRequestError(summary.error)}
          action={<Button title="Try again" variant="secondary" onPress={() => summary.refetch()} />}
        />
      );
    }
    if (shares.length === 0) {
      return <EmptyState icon="pieChart" title="No spending to show yet" message="Once you log expenses, you'll see where your money goes by category." />;
    }
    return (
      <Card style={{ padding: 20, gap: spacing.lg }}>
        <View style={styles.cardHeader} accessible accessibilityRole="header" accessibilityLabel={`${monthName(month)} spending, ${formatAmount(summary.data.spentMinor, currency)}`}>
          <Text variant="headline" style={styles.fill}>
            {`${monthName(month)} spending`}
          </Text>
          <Text variant="headline" color="primaryText">
            {formatWholeAmount(summary.data.spentMinor, currency)}
          </Text>
        </View>
        <View style={[stacked ? styles.chartColumn : styles.chartRow, { gap: 20 }]}>
          <DonutChart segments={shares.map((share) => ({ key: share.category, value: share.totalMinor, color: categoryColors[share.category] }))} />
          <View style={stacked ? styles.stretch : styles.fill}>
            {shares.map((share) => (
              <Pressable
                key={share.category}
                accessibilityRole="button"
                accessibilityLabel={`${CATEGORY_META[share.category].label}, ${share.percent}%, ${formatAmount(share.totalMinor, currency)}`}
                accessibilityHint="Shows this category's expenses"
                onPress={() => router.push({ pathname: "/reports/[category]", params: { category: share.category } })}
                android_ripple={{ color: colors.border }}
                // Full 44 pt / 48 dp rows: taller than the Figma legend, but each row is a real button.
                style={({ pressed }) => [styles.legendRow, { gap: spacing.sm, minHeight: minTouchTarget }, pressed && Platform.OS === "ios" && { opacity: 0.6 }]}
              >
                <View style={[styles.dot, { backgroundColor: categoryColors[share.category] }]} />
                <Text variant="footnote" style={styles.fill} numberOfLines={1}>
                  {CATEGORY_META[share.category].label}
                </Text>
                <Text variant="label" color="textMuted">
                  {`${share.percent}%`}
                </Text>
                <Icon name="chevronRight" color={colors.textMuted} size={14} />
              </Pressable>
            ))}
          </View>
        </View>
        {sentence ? (
          <Text variant="footnote" color="textMuted">
            {sentence}
          </Text>
        ) : null}
      </Card>
    );
  };

  return (
    <Screen
      edges={["top", "left", "right"]}
      contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}
      refreshing={summary.isFetching && !summary.isLoading}
      onRefresh={() => summary.refetch()}
    >
      <Text variant="title" accessibilityRole="header">
        Reports
      </Text>
      {chart()}
      {settings}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  cardHeader: { flexDirection: "row", alignItems: "center" },
  chartRow: { flexDirection: "row", alignItems: "center" },
  chartColumn: { alignItems: "center" },
  stretch: { alignSelf: "stretch" },
  legendRow: { flexDirection: "row", alignItems: "center" },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
