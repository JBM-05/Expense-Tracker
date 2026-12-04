import { useLocalSearchParams } from "expo-router";

import { EditExpenseScreen } from "@/features/expenses/screens/edit-expense-screen";

export default function EditExpenseRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditExpenseScreen id={id} />;
}
