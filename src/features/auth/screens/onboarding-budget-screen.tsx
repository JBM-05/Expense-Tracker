import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { StepIndicator } from "@/components/ui/progress";
import { ListRow, RowGroup } from "@/components/ui/rows";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { usePutBudgetMutation } from "@/features/dashboard/api";
import { describeRequestError } from "@/lib/api/errors";
import { daysInMonth, monthKeyOf } from "@/lib/date";
import { deviceTimeZone } from "@/lib/locale";
import { amountToInputText, displayDigits, formatAmount, minorUnitDigits, parseAmountInput } from "@/lib/money";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

import { selectCurrentUser } from "../model/auth-slice";

/** Whole-currency quick picks from the design. */
const QUICK_PICKS = [800, 1_000, 1_200, 1_500];
const CURRENCY_NAMES: Record<string, string> = { LYD: "Libyan dinar" };

/** Figma A7 Set monthly budget (onboarding step 2 of 3). */
export function OnboardingBudgetScreen() {
  const router = useRouter();
  const { colors, radius, spacing, typography } = useTheme();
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
  const perDayMinor = amountMinor ? Math.round(amountMinor / daysInMonth(month) / unit) * unit : null;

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

      <View
        style={[
          styles.amountCard,
          { backgroundColor: colors.surface, borderColor: error ? colors.danger : colors.primary, borderRadius: radius.lg, paddingVertical: 20 },
        ]}
      >
        <Text variant="callout" color="textMuted" importantForAccessibility="no" accessibilityElementsHidden>
          Monthly budget
        </Text>
        <View style={styles.amountRow}>
          <TextInput
            value={text}
            onChangeText={(next) => {
              setText(next);
              if (error) setError(null);
            }}
            accessibilityLabel={`Monthly budget in ${currency}`}
            accessibilityHint={error ?? undefined}
            keyboardType="decimal-pad"
            returnKeyType="done"
            maxLength={9}
            selectTextOnFocus
            style={[typography.amount, styles.amountInput, { color: colors.text }]}
          />
          <Text variant="amount" importantForAccessibility="no" accessibilityElementsHidden>
            {currency}
          </Text>
        </View>
        {perDayMinor !== null ? (
          <Text variant="footnote" color="textMuted">
            {`≈ ${formatAmount(perDayMinor, currency, { trimWhole: true })} a day`}
          </Text>
        ) : null}
      </View>
      {error ? (
        <View style={[styles.errorRow, { gap: 6 }]} accessible accessibilityRole="alert" accessibilityLabel={`Error: ${error}`}>
          <Icon name="alertCircle" color={colors.danger} size={16} />
          <Text variant="footnote" color="danger">
            {error}
          </Text>
        </View>
      ) : null}

      <Text variant="callout" color="textMuted" accessibilityRole="header">
        Quick picks
      </Text>
      <View style={[styles.chips, { gap: spacing.sm }]} accessibilityRole="radiogroup">
        {QUICK_PICKS.map((whole) => {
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
  amountCard: { borderWidth: 2, alignItems: "center", gap: 4, paddingHorizontal: 16 },
  amountRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  amountInput: { minWidth: 60, padding: 0, textAlign: "right" },
  errorRow: { flexDirection: "row", alignItems: "center" },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  spacer: { flexGrow: 1 },
});
