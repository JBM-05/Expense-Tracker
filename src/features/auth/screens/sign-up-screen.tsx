import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";

/** Flow A2 → A7 → A8 (account, monthly budget, notifications). Built in Sprint 3. */
export function SignUpScreen() {
  return (
    <Screen>
      <EmptyState
        title="Create your account"
        message="Account creation arrives with the PocketWise API. Use the dev preview on the welcome screen meanwhile."
      />
    </Screen>
  );
}
