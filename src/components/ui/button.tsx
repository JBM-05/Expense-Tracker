import { ActivityIndicator, Platform, Pressable, StyleSheet, type PressableProps } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Text } from "./text";

export type ButtonProps = Omit<PressableProps, "children" | "style"> & {
  title: string;
  variant?: "primary" | "secondary" | "destructive";
  loading?: boolean;
};

export function Button({ title, variant = "primary", loading = false, disabled, ...rest }: ButtonProps) {
  const { colors, radius, spacing, minTouchTarget } = useTheme();
  const isDisabled = disabled || loading;

  const background = variant === "primary" ? colors.primary : "transparent";
  const foreground = variant === "primary" ? colors.onPrimary : variant === "destructive" ? colors.danger : colors.primary;
  const borderColor = variant === "primary" ? colors.primary : variant === "destructive" ? colors.danger : colors.border;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!isDisabled, busy: loading }}
      disabled={isDisabled}
      android_ripple={{ color: foreground, foreground: true }}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: minTouchTarget,
          backgroundColor: background,
          borderColor,
          borderRadius: radius.md,
          paddingHorizontal: spacing.lg,
          opacity: isDisabled ? 0.5 : pressed && Platform.OS === "ios" ? 0.7 : 1,
        },
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <Text variant="headline" style={{ color: foreground }}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth * 2,
    overflow: "hidden",
  },
});
