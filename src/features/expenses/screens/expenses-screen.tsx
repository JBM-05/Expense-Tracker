import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import type { ExpenseSort } from "@/store/ui-slice";
import { SearchField } from "@/components/ui/search-field";
import { Text } from "@/components/ui/text";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { describeRequestError, isNetworkError } from "@/lib/api/errors";
import { monthKeyOf, monthName } from "@/lib/date";
import { deviceTimeZone } from "@/lib/locale";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { filtersChanged, monthSelected, selectExpenseFilters, selectSelectedMonth } from "@/store/ui-slice";
import { useTheme } from "@/theme/use-theme";

import { useGetExpensesQuery } from "../api";
import { SwipeableExpenseRow } from "../components/swipeable-expense-row";
import { useDebouncedValue } from "../hooks/use-debounced-value";
import { useDeleteExpenseWithUndo } from "../hooks/use-delete-expense";
import { CATEGORIES, CATEGORY_META } from "../model/categories";
import { buildExpenseList, rangeLabel, type ExpenseListItem } from "../model/expense-list";

const SORT_LABELS: Record<ExpenseSort, string> = { newest: "Newest first", oldest: "Oldest first", amount: "By amount" };

/** Figma C1 Expenses list, with C3 (no results), C6 (empty) and the load-error state (F4). */
export function ExpensesScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { categoryColors, colors, radius, spacing } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const filters = useAppSelector(selectExpenseFilters);
  const selectedMonth = useAppSelector(selectSelectedMonth);
  const deleteWithUndo = useDeleteExpenseWithUndo();
  const [pulled, setPulled] = useState(false);

  const timeZone = user?.timeZone ?? deviceTimeZone();
  const currency = user?.currency ?? "LYD";
  const now = new Date();
  const currentMonth = monthKeyOf(now, timeZone);
  const month = selectedMonth ?? currentMonth;
  const search = useDebouncedValue(filters.search.trim());

  const query = useGetExpensesQuery({
    month,
    category: filters.categories.length > 0 ? filters.categories : undefined,
    q: search || undefined,
    sort: filters.sort,
  });
  // A new month, filter, search or sort is a new list: start it from the top, not mid-way.
  const list = useRef<FlashListRef<ExpenseListItem>>(null);
  const listKey = JSON.stringify([month, filters.categories, search, filters.sort]);
  useEffect(() => {
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [listKey]);

  const { items, stickyHeaderIndices } = buildExpenseList(query.data?.items ?? [], { sort: filters.sort, now, timeZone, currency });

  const filtered = search.length > 0 || filters.categories.length > 0;
  // C6: a new month with nothing logged shows only the invitation to add the first expense.
  const firstRun = query.data?.items.length === 0 && !filtered && month === currentMonth;
  // F4: a failed first load shows only the title and the error.
  const loadFailed = !!query.error && !query.data;
  // C3: while searching, the title, the search field and the results are all that show.
  const searching = filters.search.length > 0;
  // The range chip opens the filter sheet. A non-default sort is written into its label, so it is never shown by colour alone.
  const rangeChipLabel = filters.sort === "newest" ? rangeLabel(month, currentMonth) : `${rangeLabel(month, currentMonth)} · ${SORT_LABELS[filters.sort]}`;

  const toggleCategory = (category: (typeof CATEGORIES)[number]) =>
    dispatch(
      filtersChanged({
        categories: filters.categories.includes(category) ? filters.categories.filter((item) => item !== category) : [...filters.categories, category],
      }),
    );

  const renderItem = ({ item }: { item: ExpenseListItem }) => {
    if (item.type === "header") {
      return (
        <View accessible accessibilityRole="header" accessibilityLabel={item.accessibilityLabel} style={[styles.sectionHeader, { backgroundColor: colors.background, paddingHorizontal: spacing.xl, paddingVertical: spacing.sm }]}>
          <Text variant="label" color="textMuted" style={styles.uppercase}>
            {item.total ? `${item.label} · ${item.total}` : item.label}
          </Text>
        </View>
      );
    }
    const { expense, row, first, last } = item;
    return (
      <View
        // A new view whenever the row's corners change (e.g. after a delete is undone): Android keeps
        // the old clip of an overflow-hidden view whose radii change, which left the row blank.
        key={`${expense.id}:${first ? "first" : ""}:${last ? "last" : ""}`}
        style={[
          styles.cardRow,
          { backgroundColor: colors.surface, borderColor: colors.border, marginHorizontal: spacing.xl },
          first && { borderTopWidth: 1, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
          last && { borderBottomWidth: 1, borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg, marginBottom: spacing.sm },
        ]}
      >
        <SwipeableExpenseRow
          {...row}
          iconColor={categoryColors[expense.category]}
          onPress={() => router.push({ pathname: "/expenses/[id]", params: { id: expense.id } })}
          onDelete={() => deleteWithUndo(expense, monthKeyOf(expense.occurredAt, timeZone))}
        />
      </View>
    );
  };

  const emptyContent = () => {
    if (query.isLoading) return <ActivityIndicator accessibilityLabel="Loading expenses" color={colors.primary} style={{ marginTop: spacing.xxl }} />;
    if (query.error && !query.data) {
      return (
        <EmptyState
          size="screen"
          tone="neutral"
          icon="wifiOff"
          title="Couldn’t load your expenses"
          message={isNetworkError(query.error) ? "Check your connection and try again. Anything you add now is still saved on this phone." : describeRequestError(query.error)}
          action={<Button title="Try again" style={styles.center} onPress={() => query.refetch()} />}
        />
      );
    }
    if (search) {
      return (
        <EmptyState
          size="screen"
          icon="search"
          title={`No results for “${search}”`}
          message="Check the spelling, or search by category, note or amount (e.g. “Food” or “18.50”)."
          action={<Button title="Clear search" variant="secondary" style={styles.center} onPress={() => dispatch(filtersChanged({ search: "" }))} />}
        />
      );
    }
    if (filters.categories.length > 0) {
      return (
        <EmptyState
          size="screen"
          icon="sliders"
          title="No matching expenses"
          message={`Nothing in ${filters.categories.map((category) => CATEGORY_META[category].label).join(", ")} for ${rangeLabel(month, currentMonth).toLowerCase()}.`}
          action={<Button title="Clear filters" variant="secondary" style={styles.center} onPress={() => dispatch(filtersChanged({ categories: [] }))} />}
        />
      );
    }
    if (month !== currentMonth) {
      return (
        <EmptyState
          size="screen"
          icon="calendar"
          title={`No expenses in ${monthName(month)}`}
          message="Nothing was logged that month."
          action={<Button title="Show this month" variant="secondary" style={styles.center} onPress={() => dispatch(monthSelected(null))} />}
        />
      );
    }
    return (
      <EmptyState
        size="hero"
        icon="receipt"
        title="No expenses yet"
        message="Log your first one – it takes about 5 seconds. Your dashboard fills in as you go."
        action={<Button title="Add first expense" icon="plus" onPress={() => router.push("/expense/new")} />}
      />
    );
  };

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[styles.fill, { backgroundColor: colors.background }]}>
      {/* C6 keeps only the empty state with its one primary action, so there is no title or "+" either. */}
      {firstRun ? null : (
        <View style={{ gap: spacing.lg, paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}>
          <View style={styles.titleRow}>
            <Text variant="title" accessibilityRole="header" style={styles.fill}>
              Expenses
            </Text>
            {searching || loadFailed ? null : (
              <IconButton icon="plus" appearance="filled" accessibilityLabel="Add expense" onPress={() => router.push("/expense/new")} />
            )}
          </View>
          {loadFailed ? null : (
            <SearchField value={filters.search} onChangeText={(text) => dispatch(filtersChanged({ search: text }))} placeholder="Search expenses" />
          )}
        </View>
      )}
      {firstRun || loadFailed || searching ? null : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chips}
          contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.sm }}
        >
          <Chip role="button" label={rangeChipLabel} selected onPress={() => router.push("/expense-filter")} />
          {CATEGORIES.map((category) => (
            <Chip key={category} label={CATEGORY_META[category].label} selected={filters.categories.includes(category)} onPress={() => toggleCategory(category)} />
          ))}
        </ScrollView>
      )}
      {/* FlashList 2.0 measures its first-item offset against its own position in the parent, so it
          must sit at y = 0 of its parent or sticky headers switch at the wrong scroll offset. */}
      <View style={styles.fill}>
        <FlashList
          ref={list}
          data={items}
          renderItem={renderItem}
          keyExtractor={(item) => item.key}
          getItemType={(item) => item.type}
          stickyHeaderIndices={stickyHeaderIndices}
          ListEmptyComponent={<View style={{ flexGrow: 1, paddingHorizontal: spacing.xl }}>{emptyContent()}</View>}
          // Horizontal insets live on the items: the sticky header copy is drawn outside the content container.
          contentContainerStyle={{ paddingBottom: spacing.xxl, flexGrow: 1 }}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          refreshing={pulled && query.isFetching}
          onRefresh={() => {
            setPulled(true);
            query.refetch().finally(() => setPulled(false));
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center" },
  chips: { flexGrow: 0 },
  center: { alignSelf: "center" },
  uppercase: { textTransform: "uppercase" },
  sectionHeader: { flexDirection: "row" },
  cardRow: { borderLeftWidth: 1, borderRightWidth: 1, overflow: "hidden" },
});
