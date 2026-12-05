import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/button";
import { SheetHeader } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Text } from "@/components/ui/text";
import type { ExpenseSort } from "@/contracts/expense";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { addMonths, monthKeyOf } from "@/lib/date";
import { deviceTimeZone } from "@/lib/locale";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { filtersChanged, monthSelected, selectExpenseFilters, selectSelectedMonth } from "@/store/ui-slice";
import { useTheme } from "@/theme/use-theme";

import { useGetExpensesQuery } from "../api";
import { useDebouncedValue } from "../hooks/use-debounced-value";
import { CATEGORIES, CATEGORY_META, type Category } from "../model/categories";
import { rangeLabel, rangeOf, type DateRange } from "../model/expense-list";

const RANGE_OPTIONS = [
  { value: "thisMonth", label: "This month" },
  { value: "lastMonth", label: "Last month" },
  { value: "custom", label: "Custom" },
] as const;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "amount", label: "Amount" },
] as const;

/**
 * Figma C2 "Filter & sort" sheet. Choices stay a draft until "Show N results",
 * and the count is live, so the user knows what they will get before applying.
 */
export function ExpenseFilterScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { colors, spacing } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const filters = useAppSelector(selectExpenseFilters);
  const selectedMonth = useAppSelector(selectSelectedMonth);

  const timeZone = user?.timeZone ?? deviceTimeZone();
  const currentMonth = monthKeyOf(new Date(), timeZone);
  const initialRange = rangeOf(selectedMonth, currentMonth);

  const [range, setRange] = useState<DateRange>(initialRange);
  const [customMonth, setCustomMonth] = useState(initialRange === "custom" && selectedMonth ? selectedMonth : addMonths(currentMonth, -2));
  const [categories, setCategories] = useState<Category[]>(filters.categories);
  const [sort, setSort] = useState<ExpenseSort>(filters.sort);

  const month = range === "thisMonth" ? currentMonth : range === "lastMonth" ? addMonths(currentMonth, -1) : customMonth;
  const search = useDebouncedValue(filters.search.trim());
  const preview = useGetExpensesQuery({ month, category: categories.length > 0 ? categories : undefined, q: search || undefined, sort });
  const count = preview.data?.items.length;
  const showTitle = preview.isFetching || count === undefined ? "Show results" : `Show ${count} ${count === 1 ? "result" : "results"}`;

  const toggle = (category: Category) =>
    setCategories((current) => (current.includes(category) ? current.filter((item) => item !== category) : [...current, category]));

  const reset = () => {
    setRange("thisMonth");
    setCategories([]);
    setSort("newest");
  };

  const apply = () => {
    dispatch(monthSelected(range === "thisMonth" ? null : month));
    dispatch(filtersChanged({ categories, sort }));
    router.back();
  };

  return (
    <SafeAreaView edges={["bottom", "left", "right"]} style={{ backgroundColor: colors.surface }}>
      <SheetHeader title="Filter & sort" onClose={() => router.back()} />
      {/* Figma C2: content starts 8 below the header, 14 between labels and controls. */}
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.lg, gap: 14 }}>
        <Text variant="callout" color="textMuted" accessibilityRole="header">
          Date range
        </Text>
        <SegmentedControl label="Date range" options={RANGE_OPTIONS} value={range} onChange={setRange} />
        {range === "custom" ? (
          <View style={[styles.row, { gap: spacing.sm }]}>
            <IconButton icon="chevronLeft" accessibilityLabel="Previous month" onPress={() => setCustomMonth((value) => addMonths(value, -1))} />
            <Text variant="headline" accessibilityLiveRegion="polite" style={[styles.fill, styles.centerText]}>
              {rangeLabel(customMonth, currentMonth)}
            </Text>
            {customMonth < currentMonth ? (
              <IconButton icon="chevronRight" accessibilityLabel="Next month" onPress={() => setCustomMonth((value) => addMonths(value, 1))} />
            ) : (
              <View style={styles.placeholder} />
            )}
          </View>
        ) : null}

        <Text variant="callout" color="textMuted" accessibilityRole="header">
          Categories
        </Text>
        <View style={[styles.wrap, { gap: spacing.sm }]}>
          {CATEGORIES.map((category) => (
            <Chip key={category} label={CATEGORY_META[category].label} selected={categories.includes(category)} onPress={() => toggle(category)} />
          ))}
        </View>

        <Text variant="callout" color="textMuted" accessibilityRole="header">
          Sort by
        </Text>
        <SegmentedControl label="Sort by" options={SORT_OPTIONS} value={sort} onChange={setSort} />
      </ScrollView>
      <View style={[styles.row, { gap: spacing.md, paddingHorizontal: spacing.xl, paddingVertical: spacing.md }]}>
        <Button title="Reset" variant="secondary" style={styles.fill} onPress={reset} />
        <Button title={showTitle} accessibilityLabel={showTitle} style={styles.fill} onPress={apply} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: "row", alignItems: "center" },
  wrap: { flexDirection: "row", flexWrap: "wrap" },
  centerText: { textAlign: "center" },
  placeholder: { width: 48 },
});
