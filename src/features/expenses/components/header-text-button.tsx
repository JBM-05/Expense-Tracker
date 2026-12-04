import { Pressable, StyleSheet } from "react-native";

import { Text } from "@/components/ui/text";

/** iOS-style text action in a navigation bar ("Cancel", "Save", "Edit"). */
export function HeaderTextButton({ label, onPress, strong = false, disabled = false }: { label: string; onPress: () => void; strong?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} hitSlop={12} style={styles.button}>
      <Text variant={strong ? "headline" : "body"} color="primaryText" style={disabled && styles.disabled}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  disabled: { opacity: 0.5 },
});
