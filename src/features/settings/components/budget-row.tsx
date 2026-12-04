import { useRouter } from "expo-router";

import { ListRow } from "@/components/ui/rows";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { useGetBudgetQuery } from "@/features/dashboard/api";
import { monthKeyOf } from "@/lib/date";
import { deviceTimeZone } from "@/lib/locale";
import { formatAmount } from "@/lib/money";
import { useAppSelector } from "@/store/hooks";

/** "Monthly budget · 1,200 LYD" row that opens the E2 budget sheet. */
export function BudgetRow() {
  const router = useRouter();
  const user = useAppSelector(selectCurrentUser);
  const month = monthKeyOf(new Date(), user?.timeZone ?? deviceTimeZone());
  const { data } = useGetBudgetQuery(month);
  const currency = user?.currency ?? "LYD";
  return (
    <ListRow
      icon="wallet"
      label="Monthly budget"
      value={data ? formatAmount(data.amountMinor, currency, { trimWhole: true }) : "Not set"}
      onPress={() => router.push("/budget")}
    />
  );
}
