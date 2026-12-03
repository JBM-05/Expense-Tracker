import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Text } from "./text";

export type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
};

/** Labelled input. The error is announced and shown as text, not by color alone. */
export function TextField({ label, error, style, ...rest }: TextFieldProps) {
  const { colors, radius, spacing, typography, minTouchTarget } = useTheme();

  return (
    <View style={{ gap: spacing.xs }}>
      <Text variant="subhead" color="textMuted">
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error}
        placeholderTextColor={colors.textMuted}
        style={[
          typography.body,
          styles.input,
          {
            minHeight: minTouchTarget,
            color: colors.text,
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : colors.border,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
          },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text variant="footnote" color="danger" accessibilityRole="alert" accessibilityLiveRegion="polite">
          {`Error: ${error}`}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1 },
});
