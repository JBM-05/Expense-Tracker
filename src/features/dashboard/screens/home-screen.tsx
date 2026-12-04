import { useRouter } from "expo-router";
import { Temporal } from "temporal-polyfill";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { daysLeftInMonth } from "@/lib/date";
import { deviceTimeZone } from "@/lib/locale";
import { useAppSelector } from "@/store/hooks";
import { selectIsOffline } from "@/store/ui-slice";

/** Flow B1. The "left to spend" card and recent expenses arrive with the expenses API. */
export function HomeScreen() {
  const router = useRouter();
  const user = useAppSelector(selectCurrentUser);
  const offline = useAppSelector(selectIsOffline);

  const timeZone = user?.timeZone ?? deviceTimeZone();
  const now = Temporal.Now.instant().toString();
  const monthName = Temporal.Now.plainDateISO(timeZone).toLocaleString(undefined, { month: "long" });

  return (
    <Screen>
      {offline ? (
        <Banner tone="offline" title="You're offline" message="Anything you add now is saved on this phone and syncs later." />
      ) : null}
      <Text variant="title">{monthName}</Text>
      <Text color="textMuted">{`${daysLeftInMonth(now, timeZone)} days left this month`}</Text>
      <EmptyState
        title="No expenses yet"
        message="Log your first purchase to see what you have left to spend."
        action={<Button title="Add expense" onPress={() => router.push("/expense/new")} />}
      />
    </Screen>
  );
}
