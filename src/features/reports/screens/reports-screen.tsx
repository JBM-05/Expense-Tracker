import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";

/** Flow D1. Category donut (with a text legend and list alternative) and settings. */
export function ReportsScreen() {
  return (
    <Screen>
      <EmptyState title="No spending to show yet" message="Once you log expenses, you'll see where your money goes by category." />
    </Screen>
  );
}
