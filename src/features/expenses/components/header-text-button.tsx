import { Platform, Pressable, StyleSheet } from "react-native";

import { Text } from "@/components/ui/text";

/**
 * Text action in a navigation bar ("Cancel", "Save", "Edit"). iOS: Headline for the
 * strong action (Figma B2). Android: the M3 top-app-bar text button, Callout (Figma F8).
 */
export function HeaderTextButton({ label, onPress, strong = false, disabled = false }: { label: string; onPress: () => void; strong?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} hitSlop={12} style={styles.button}>
      <Text variant={Platform.OS === "android" ? "callout" : strong ? "headline" : "body"} color="primaryText" style={disabled && styles.disabled}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: Platform.OS === "android" ? 48 : 44, justifyContent: "center", paddingHorizontal: Platform.OS === "android" ? 12 : 4 },
  disabled: { opacity: 0.5 },
});
