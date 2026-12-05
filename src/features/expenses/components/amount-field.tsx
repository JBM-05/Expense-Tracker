import { forwardRef, useImperativeHandle, useRef } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme/use-theme";

type AmountFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  currency: string;
  error?: string | null;
  autoFocus?: boolean;
};

/** The amount card at the top of the expense form: large figure, currency after it, number pad. */
export const AmountField = forwardRef<TextInput, AmountFieldProps>(function AmountField(
  { value, onChangeText, currency, error, autoFocus },
  ref,
) {
  const { colors, radius, spacing, typography } = useTheme();
  const input = useRef<TextInput>(null);
  useImperativeHandle(ref, () => input.current as TextInput, []);
  return (
    <View style={{ gap: spacing.sm }}>
      {/* The whole card focuses the field: the input itself is only as wide as its digits. Screen
          readers still reach the input directly, so the card is not an accessibility element. */}
      <Pressable
        accessible={false}
        onPress={() => input.current?.focus()}
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : colors.border,
            borderWidth: error ? 2 : 1,
            borderRadius: radius.lg,
          },
        ]}
      >
        <Text variant="callout" color="textMuted" importantForAccessibility="no" accessibilityElementsHidden>
          Amount
        </Text>
        <View style={styles.row}>
          <TextInput
            ref={input}
            value={value}
            onChangeText={onChangeText}
            accessibilityLabel={`Amount in ${currency}`}
            accessibilityHint={error ?? undefined}
            placeholder="0.00"
            placeholderTextColor={colors.textMuted}
            keyboardType="decimal-pad"
            autoFocus={autoFocus}
            maxLength={10}
            style={[typography.amount, styles.input, { color: colors.text }]}
          />
          <Text variant="amount" importantForAccessibility="no" accessibilityElementsHidden>
            {currency}
          </Text>
        </View>
      </Pressable>
      {error ? (
        <View style={[styles.error, { gap: 6 }]} accessible accessibilityRole="alert" accessibilityLiveRegion="polite" accessibilityLabel={`Error: ${error}`}>
          <Icon name="alertCircle" color={colors.danger} size={16} />
          <Text variant="footnote" color="danger">
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  card: { alignItems: "center", paddingVertical: 20, paddingHorizontal: 16, gap: 4 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  input: { minWidth: 60, padding: 0, textAlign: "right" },
  error: { flexDirection: "row", alignItems: "center" },
});
