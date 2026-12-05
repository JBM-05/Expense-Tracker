import { Stack, useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Card, IconBadge } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ExpenseRow } from "@/components/ui/expense-row";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { CATEGORIES, type Category } from "@/contracts/categories";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { CATEGORY_META } from "@/features/expenses/model/categories";
import { describeExpense } from "@/features/expenses/model/expense-display";
import { describeRequestError } from "@/lib/api/errors";
import { formatDayAndTime, formatRelativeDay, monthKeyOf, monthName } from "@/lib/date";
import { deviceTimeZone } from "@/lib/locale";
import { formatAmount } from "@/lib/money";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

import { useGetCategoryReportQuery, useGetReportSummaryQuery } from "../api";
import { WeeklyBars } from "../components/weekly-bars";
import { categoryShares, weekBars } from "../model/report-display";

export function isCategory(value: string | undefined): value is Category {
  return CATEGORIES.includes(value as Category);
}

/** Figma D2 category drill-down: total and share, weekly bars, the category's expenses. */
export function CategoryReportScreen({ category }: { category: Category }) {
  const router = useRouter();
  const { categoryColors, colors, spacing } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const currency = user?.currency ?? "LYD";
  const timeZone = user?.timeZone ?? deviceTimeZone();
  const now = new Date();
  const month = monthKeyOf(now, timeZone);
  const report = useGetCategoryReportQuery({ month, category });
  // The Reports summary (usually cached) gives the same rounded % as the D1 legend.
  const summaryShares = categoryShares(useGetReportSummaryQuery(month).data?.byCategory ?? []);
  const meta = CATEGORY_META[category];
  const color = categoryColors[category];

  const body = () => {
    if (report.isLoading) return <ActivityIndicator accessibilityLabel="Loading report" color={colors.primary} style={{ marginTop: spacing.xxl }} />;
    if (!report.data) {
      return (
        <EmptyState
          icon="wifiOff"
          title="Couldn’t load this category"
          message={describeRequestError(report.error)}
          action={<Button title="Try again" variant="secondary" onPress={() => report.refetch()} />}
        />
      );
    }
    const { totalMinor, share, count, weeks, items } = report.data;
    const percent = summaryShares.find((item) => item.category === category)?.percent ?? Math.round(share * 100);
    const summary = `${percent}% of ${monthName(month)} spending · ${count} ${count === 1 ? "expense" : "expenses"}`;
    return (
      <>
        <Card style={[styles.summary, { padding: 20, gap: spacing.lg }]}>
          <IconBadge icon={meta.icon} color={color} size={56} />
          <View style={styles.fill} accessible accessibilityLabel={`${meta.label}, ${formatAmount(totalMinor, currency)}, ${summary}`}>
            <Text variant="title">{formatAmount(totalMinor, currency)}</Text>
            <Text variant="footnote" color="textMuted">
              {summary}
            </Text>
          </View>
        </Card>
        <WeeklyBars bars={weekBars(weeks, currency)} color={color} />
        {items.length > 0 ? (
          <Card>
            {items.map((expense) => {
              const row = describeExpense(expense, now, timeZone, currency);
              // The category is the screen title, so rows show only when.
              const day = formatRelativeDay(expense.occurredAt, now, timeZone);
              const when = day === "Today" || day === "Yesterday" ? formatDayAndTime(expense.occurredAt, now, timeZone) : day;
              return (
                <ExpenseRow
                  key={expense.id}
                  {...row}
                  subtitle={when}
                  iconColor={color}
                  onPress={() => router.push({ pathname: "/expenses/[id]", params: { id: expense.id } }, { withAnchor: true })}
                />
              );
            })}
          </Card>
        ) : (
          <EmptyState icon={meta.icon} title={`No ${meta.label.toLowerCase()} expenses yet`} message={`Nothing in ${meta.label} for ${monthName(month)}.`} />
        )}
      </>
    );
  };

  return (
    <Screen
      edges={["left", "right"]}
      contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}
      refreshing={report.isFetching && !report.isLoading}
      onRefresh={() => report.refetch()}
    >
      <Stack.Screen options={{ title: meta.label }} />
      {body()}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, gap: 2 },
  summary: { flexDirection: "row", alignItems: "center" },
});
