import { useLocalSearchParams } from "expo-router";

import { ExpenseDetailScreen } from "@/features/expenses/screens/expense-detail-screen";

export default function ExpenseDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ExpenseDetailScreen id={id} />;
}
