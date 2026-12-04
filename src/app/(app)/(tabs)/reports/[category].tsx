import { Redirect, useLocalSearchParams } from "expo-router";

import { CategoryReportScreen, isCategory } from "@/features/reports/screens/category-report-screen";

export default function CategoryReportRoute() {
  const { category } = useLocalSearchParams<{ category: string }>();
  // Deep links are untrusted input: an unknown category goes back to Reports.
  if (!isCategory(category)) return <Redirect href="/reports" />;
  return <CategoryReportScreen category={category} />;
}
