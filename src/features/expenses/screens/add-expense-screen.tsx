import { useRouter } from "expo-router";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";

/** Flow B2. Amount-first form with category chips; offline saves go to the SQLite outbox. */
export function AddExpenseScreen() {
  const router = useRouter();
  return (
    <Screen>
      <EmptyState
        title="New expense"
        message="The amount, category and note form arrives in Sprint 3."
        action={<Button title="Close" variant="secondary" onPress={() => router.back()} />}
      />
    </Screen>
  );
}
