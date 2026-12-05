import { forwardRef, useState } from "react";
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import { Text } from "./text";

export type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
};

/**
 * Labelled input (Figma Text Field). A 2 px border/focus outline shows focus. The error is
 * announced and shown with an icon and text, not by color alone.
 */
export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField({ label, error, style, onFocus, onBlur, ...rest }, ref) {
  const { colors, radius, spacing, typography, minTouchTarget } = useTheme();
  const [focused, setFocused] = useState(false);
  // Thicker outlines take their extra width from the padding, so the text never moves.
  const borderWidth = error || focused ? 2 : 1;

  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="callout" color="textMuted">
        {label}
      </Text>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        accessibilityHint={error}
        placeholderTextColor={colors.textMuted}
        style={[
          typography.body,
          {
            minHeight: Math.max(52, minTouchTarget),
            color: colors.text,
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : focused ? colors.borderFocus : colors.borderInput,
            borderWidth,
            borderRadius: radius.md,
            paddingHorizontal: spacing.lg - (borderWidth - 1),
            paddingVertical: spacing.md - (borderWidth - 1),
          },
          style,
        ]}
        {...rest}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
      />
      {error ? (
        <View style={[styles.errorRow, { gap: 6 }]} accessibilityRole="alert" accessibilityLiveRegion="polite" accessible accessibilityLabel={`Error: ${error}`}>
          <Icon name="alertCircle" color={colors.danger} size={16} />
          <Text variant="footnote" color="danger" style={styles.errorText}>
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  errorRow: { flexDirection: "row", alignItems: "flex-start" },
  errorText: { flex: 1 },
});
