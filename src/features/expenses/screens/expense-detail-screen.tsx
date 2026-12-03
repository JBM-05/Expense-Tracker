import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";

/** Flow C4. Detail with edit, receipt and delete confirmation. */
export function ExpenseDetailScreen({ id }: { id: string }) {
  return (
    <Screen>
      <EmptyState title="Expense" message={`Details for expense ${id} arrive with the expenses API.`} />
    </Screen>
  );
}
