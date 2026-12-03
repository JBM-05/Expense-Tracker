import { useRouter } from "expo-router";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";

/** Flow C1. The grouped list (FlashList v2), search and filter sheet arrive in Sprint 3. */
export function ExpensesScreen() {
  const router = useRouter();
  return (
    <Screen>
      <EmptyState
        title="No expenses this month"
        message="Expenses you log appear here, grouped by day."
        action={<Button title="Add expense" onPress={() => router.push("/expense/new")} />}
      />
    </Screen>
  );
}
