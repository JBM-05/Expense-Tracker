import { StyleSheet, TextInput, View } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import { Text } from "./text";

type AmountCardProps = {
  value: string;
  onChangeText: (text: string) => void;
  currency: string;
  /** Screen-reader name of the field, e.g. "Monthly budget in LYD". */
  accessibilityLabel: string;
  /** Small label above the amount; hidden from screen readers (the field label says it). */
  label?: string;
  /** Line under the amount, e.g. "≈ 40 LYD a day". */
  caption?: string;
  error?: string | null;
  /** "surface" on screens, "background" inside a white sheet (Figma E2). */
  fill?: "surface" | "background";
};

/** Figma budget amount: a large editable amount with the currency code after it (A7, E2). */
export function AmountCard({ value, onChangeText, currency, accessibilityLabel, label, caption, error, fill = "surface" }: AmountCardProps) {
  const { colors, radius, typography } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <View
        style={[
          styles.card,
          { backgroundColor: fill === "surface" ? colors.surface : colors.background, borderColor: error ? colors.danger : colors.primary, borderRadius: radius.lg },
        ]}
      >
        {label ? (
          <Text variant="callout" color="textMuted" importantForAccessibility="no" accessibilityElementsHidden>
            {label}
          </Text>
        ) : null}
        <View style={styles.row}>
          <TextInput
            value={value}
            onChangeText={onChangeText}
            accessibilityLabel={accessibilityLabel}
            accessibilityHint={error ?? undefined}
            keyboardType="decimal-pad"
            returnKeyType="done"
            maxLength={9}
            selectTextOnFocus
            style={[typography.amount, styles.input, { color: colors.text }]}
          />
          <Text variant="amount" importantForAccessibility="no" accessibilityElementsHidden>
            {currency}
          </Text>
        </View>
        {caption ? (
          <Text variant="footnote" color="textMuted">
            {caption}
          </Text>
        ) : null}
      </View>
      {error ? (
        <View style={styles.errorRow} accessible accessibilityRole="alert" accessibilityLabel={`Error: ${error}`}>
          <Icon name="alertCircle" color={colors.danger} size={16} />
          <Text variant="footnote" color="danger">
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 2, alignItems: "center", gap: 4, paddingHorizontal: 16, paddingVertical: 16 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  input: { minWidth: 60, padding: 0, textAlign: "right" },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 6 },
});
