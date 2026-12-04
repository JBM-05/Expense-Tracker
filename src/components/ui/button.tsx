import { ActivityIndicator, Platform, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import type { IconName } from "./icons";
import { Text } from "./text";

export type ButtonProps = Omit<PressableProps, "children" | "style"> & {
  title: string;
  /**
   * Figma Button: primary = the one main action per screen, secondary = an
   * alternative, ghost = low-emphasis text action. Destructive is for delete only.
   */
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  icon?: IconName;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const BUTTON_HEIGHT = 52;

export function Button({ title, variant = "primary", icon, loading = false, disabled, style, ...rest }: ButtonProps) {
  const { colors, radius, spacing, minTouchTarget } = useTheme();
  const isDisabled = disabled || loading;

  const background = variant === "primary" ? colors.primary : variant === "ghost" ? "transparent" : colors.surface;
  const foreground = variant === "primary" ? colors.onPrimary : variant === "destructive" ? colors.danger : colors.primaryText;
  const borderColor =
    variant === "primary" ? colors.primary : variant === "destructive" ? colors.danger : variant === "secondary" ? colors.borderStrong : "transparent";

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
          minHeight: Math.max(BUTTON_HEIGHT, minTouchTarget),
          backgroundColor: background,
          borderColor,
          borderRadius: radius.md,
          paddingHorizontal: spacing.xl,
          gap: spacing.sm,
          opacity: isDisabled ? 0.5 : pressed && Platform.OS === "ios" ? 0.7 : 1,
        },
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <View style={[styles.content, { gap: spacing.sm }]}>
          {icon ? <Icon name={icon} color={foreground} size={20} /> : null}
          <Text variant="headline" style={[styles.label, { color: foreground }]}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    overflow: "hidden",
  },
  content: { flexDirection: "row", alignItems: "center" },
  label: { textAlign: "center", flexShrink: 1 },
});
