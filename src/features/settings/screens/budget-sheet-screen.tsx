import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AmountCard } from "@/components/ui/amount-card";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { SheetHeader } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { ToggleRow } from "@/components/ui/rows";
import { useSnackbar } from "@/components/ui/snackbar";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { useGetBudgetQuery, usePutBudgetMutation } from "@/features/dashboard/api";
import { budgetPerDayMinor, BUDGET_QUICK_PICKS } from "@/features/dashboard/model/budget";
import { describeRequestError } from "@/lib/api/errors";
import { monthKeyOf, monthName } from "@/lib/date";
import { deviceTimeZone } from "@/lib/locale";
import { amountToInputText, displayDigits, formatAmount, minorUnitDigits, parseAmountInput } from "@/lib/money";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

import { useNotificationPrefs } from "../hooks/use-notification-prefs";

/** Figma E2 Monthly budget sheet, opened from Profile and Reports. */
export function BudgetSheetScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const month = monthKeyOf(new Date(), user?.timeZone ?? deviceTimeZone());
  const budget = useGetBudgetQuery(month);
  // No budget yet (404) or an error: the form starts empty and Save reports any problem.
  const ready = !budget.isLoading;

  return (
    <SafeAreaView edges={["bottom", "left", "right"]} style={[styles.fill, { backgroundColor: colors.surface }]}>
      <SheetHeader title="Monthly budget" onClose={() => router.back()} />
      {ready ? (
        <BudgetForm month={month} initialMinor={budget.data?.amountMinor ?? null} />
      ) : (
        <ActivityIndicator accessibilityLabel="Loading your budget" color={colors.primary} style={styles.loading} />
      )}
    </SafeAreaView>
  );
}

function BudgetForm({ month, initialMinor }: { month: string; initialMinor: number | null }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const { spacing } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const currency = user?.currency ?? "LYD";
  const unit = 10 ** minorUnitDigits(currency);
  const { prefs, change } = useNotificationPrefs();

  const [text, setText] = useState(() => (initialMinor ? amountToInputText(initialMinor, currency) : ""));
  const [alerts, setAlerts] = useState(prefs.budgetAlerts);
  const [error, setError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [putBudget, { isLoading }] = usePutBudgetMutation();

  const amountMinor = parseAmountInput(text, currency, displayDigits(currency));
  const caption = amountMinor
    ? `≈ ${formatAmount(budgetPerDayMinor(amountMinor, month, currency), currency, { trimWhole: true })} a day in ${monthName(month)}`
    : undefined;

  const save = async () => {
    if (!amountMinor) {
      setError("Enter an amount above 0.");
      return;
    }
    setError(null);
    setRequestError(null);
    const result = await putBudget({ month, amountMinor });
    if ("error" in result) {
      setRequestError(describeRequestError(result.error));
      return;
    }
    if (alerts !== prefs.budgetAlerts) await change({ budgetAlerts: alerts });
    router.back();
    snackbar.show({ message: `Budget saved · ${formatAmount(amountMinor, currency, { trimWhole: true })}` });
  };

  return (
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ gap: 14, paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.lg }}>
      {requestError ? <Banner tone="danger" title="Couldn't save your budget" message={requestError} /> : null}
      <AmountCard
        value={text}
        onChangeText={(next) => {
          setText(next);
          if (error) setError(null);
        }}
        currency={currency}
        accessibilityLabel={`Monthly budget in ${currency}`}
        caption={caption}
        error={error}
        fill="background"
      />
      <View style={[styles.chips, { gap: spacing.sm }]} accessibilityRole="radiogroup" accessibilityLabel="Quick picks">
        {BUDGET_QUICK_PICKS.map((whole) => {
          const minor = whole * unit;
          return (
            <Chip
              key={whole}
              role="radio"
              label={formatAmount(minor, currency, { trimWhole: true })}
              selected={amountMinor === minor}
              onPress={() => {
                setText(amountToInputText(minor, currency));
                setError(null);
              }}
            />
          );
        })}
      </View>
      <View style={{ marginHorizontal: -spacing.lg }}>
        <ToggleRow icon="bell" label="Alert me at 80%" checked={alerts} onCheckedChange={setAlerts} />
      </View>
      <Button title="Save budget" onPress={save} loading={isLoading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  loading: { marginTop: 48 },
  chips: { flexDirection: "row", flexWrap: "wrap" },
});
