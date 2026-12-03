import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";

/** Flow A5 → A6 (email link). Built in Sprint 3. */
export function ForgotPasswordScreen() {
  return (
    <Screen>
      <EmptyState title="Reset your password" message="Password reset by email arrives with the PocketWise API." />
    </Screen>
  );
}
