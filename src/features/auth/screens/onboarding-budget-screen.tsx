import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { AmountCard } from "@/components/ui/amount-card";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { StepIndicator } from "@/components/ui/progress";
import { ListRow, RowGroup } from "@/components/ui/rows";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { usePutBudgetMutation } from "@/features/dashboard/api";
import { budgetPerDayMinor, BUDGET_QUICK_PICKS } from "@/features/dashboard/model/budget";
import { describeRequestError } from "@/lib/api/errors";
import { monthKeyOf } from "@/lib/date";
import { deviceTimeZone } from "@/lib/locale";
import { amountToInputText, displayDigits, formatAmount, minorUnitDigits, parseAmountInput } from "@/lib/money";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

import { selectCurrentUser } from "../model/auth-slice";

const CURRENCY_NAMES: Record<string, string> = { LYD: "Libyan dinar" };

/** Figma A7 Set monthly budget (onboarding step 2 of 3). */
export function OnboardingBudgetScreen() {
  const router = useRouter();
  const { spacing } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const currency = user?.currency ?? "LYD";
  const timeZone = user?.timeZone ?? deviceTimeZone();
  const month = monthKeyOf(new Date(), timeZone);
  const unit = 10 ** minorUnitDigits(currency);

  const [text, setText] = useState(() => amountToInputText(1_200 * unit, currency));
  const [error, setError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [putBudget, { isLoading }] = usePutBudgetMutation();

  const amountMinor = parseAmountInput(text, currency, displayDigits(currency));

  const onContinue = async () => {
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
    router.push("/onboarding/notifications");
  };

  return (
    <Screen edges={["bottom", "left", "right"]} contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}>
      <StepIndicator step={2} total={3} />
      <Text variant="title" accessibilityRole="header">
        Set your monthly budget
      </Text>
      <Text color="textMuted">How much can you spend this month, after rent? You can change it any time.</Text>
      {requestError ? <Banner tone="danger" title="Couldn't save your budget" message={requestError} /> : null}

      <AmountCard
        value={text}
        onChangeText={(next) => {
          setText(next);
          if (error) setError(null);
        }}
        currency={currency}
        accessibilityLabel={`Monthly budget in ${currency}`}
        label="Monthly budget"
        caption={amountMinor ? `≈ ${formatAmount(budgetPerDayMinor(amountMinor, month, currency), currency, { trimWhole: true })} a day` : undefined}
        error={error}
      />

      <Text variant="callout" color="textMuted" accessibilityRole="header">
        Quick picks
      </Text>
      <View style={[styles.chips, { gap: spacing.sm }]} accessibilityRole="radiogroup">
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

      {/* Only LYD is offered for now, so the row is read-only. */}
      <RowGroup>
        <ListRow icon="wallet" label="Currency" value={`${currency} – ${CURRENCY_NAMES[currency] ?? currency}`} />
      </RowGroup>

      <View style={styles.spacer} />
      <Button title="Continue" onPress={onContinue} loading={isLoading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap" },
  spacer: { flexGrow: 1 },
});
