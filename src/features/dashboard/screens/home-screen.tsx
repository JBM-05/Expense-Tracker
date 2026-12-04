import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ExpenseRow } from "@/components/ui/expense-row";
import { IconButton } from "@/components/ui/icon-button";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { useGetExpensesQuery } from "@/features/expenses/api";
import { describeExpense } from "@/features/expenses/model/expense-display";
import { useGetReportSummaryQuery } from "@/features/reports/api";
import { describeRequestError } from "@/lib/api/errors";
import { daysLeftInMonth, greeting, monthKeyOf, monthName } from "@/lib/date";
import { deviceTimeZone } from "@/lib/locale";
import { useAppSelector } from "@/store/hooks";
import { selectIsOffline } from "@/store/ui-slice";
import { useTheme } from "@/theme/use-theme";

import { BudgetCard } from "../components/budget-card";
import { budgetStatus } from "../model/budget";

const RECENT_COUNT = 4;

/** Figma B1 Dashboard (and B5 once an expense is saved: the snackbar comes from the form). */
export function HomeScreen() {
  const router = useRouter();
  const { categoryColors, colors, spacing } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const offline = useAppSelector(selectIsOffline);

  const timeZone = user?.timeZone ?? deviceTimeZone();
  const currency = user?.currency ?? "LYD";
  const now = new Date();
  const month = monthKeyOf(now, timeZone);
  const firstName = user?.name.split(" ")[0];

  const summary = useGetReportSummaryQuery(month);
  const recent = useGetExpensesQuery({ month, sort: "newest", limit: RECENT_COUNT });
  const daysLeft = daysLeftInMonth(now, timeZone);
  const status = summary.data ? budgetStatus(summary.data.budgetMinor, summary.data.spentMinor, daysLeft, currency) : null;
  const refreshing = (summary.isFetching && !summary.isLoading) || (recent.isFetching && !recent.isLoading);
  const refresh = () => {
    summary.refetch();
    recent.refetch();
  };

  return (
    <Screen edges={["top", "left", "right"]} contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }} refreshing={refreshing} onRefresh={refresh}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text variant="callout" color="textMuted">
            {firstName ? `${greeting(now, timeZone)}, ${firstName}` : greeting(now, timeZone)}
          </Text>
          <Text variant="title" accessibilityRole="header">
            {monthName(month)}
          </Text>
        </View>
        <IconButton icon="bell" appearance="tinted" accessibilityLabel="Notification settings" onPress={() => router.push("/reports")} />
      </View>

      {offline ? (
        <Banner tone="offline" title="You’re offline" message="Expenses you add are saved on this phone and sync when you’re back online." />
      ) : null}

      {/* F2: over budget leads with the danger banner; F1: the 80% warning follows the card. */}
      {status?.level === "over" && status.banner ? <Banner {...status.banner} /> : null}

      {summary.data ? (
        summary.data.budgetMinor > 0 ? (
          <BudgetCard
            month={month}
            budgetMinor={summary.data.budgetMinor}
            spentMinor={summary.data.spentMinor}
            currency={currency}
            daysLeft={daysLeft}
          />
        ) : (
          <Card style={{ padding: spacing.lg }}>
            <Text variant="headline">No budget for {monthName(month)}</Text>
            <Text color="textMuted">Set a monthly budget to see what you have left to spend.</Text>
          </Card>
        )
      ) : summary.error ? (
        <Banner tone="danger" title="Couldn't load your budget" message={describeRequestError(summary.error)} />
      ) : null}

      {status?.level === "warning" && status.banner ? <Banner {...status.banner} /> : null}

      <Button title="Add expense" icon="plus" onPress={() => router.push("/expense/new")} />

      <View style={styles.sectionHeader}>
        <Text variant="headline" accessibilityRole="header">
          Recent expenses
        </Text>
        <Button title="See all" variant="ghost" style={styles.seeAll} onPress={() => router.push("/expenses")} />
      </View>

      {recent.data ? (
        recent.data.items.length > 0 ? (
          <Card>
            {recent.data.items.map((expense, index) => {
              const row = describeExpense(expense, now, timeZone, currency);
              return (
                <View key={expense.id}>
                  {index > 0 ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}
                  <ExpenseRow
                    {...row}
                    iconColor={categoryColors[expense.category]}
                    onPress={() => router.push({ pathname: "/expenses/[id]", params: { id: expense.id } }, { withAnchor: true })}
                  />
                </View>
              );
            })}
          </Card>
        ) : (
          <EmptyState icon="receipt" title="No expenses yet" message="Log your first purchase to see what you have left to spend." />
        )
      ) : recent.error ? (
        <EmptyState
          icon="wifiOff"
          title="Couldn't load expenses"
          message={describeRequestError(recent.error)}
          action={<Button title="Try again" variant="secondary" onPress={refresh} />}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerText: { flex: 1, gap: 2 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  seeAll: { paddingHorizontal: 8, borderWidth: 0 },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 68 },
});
