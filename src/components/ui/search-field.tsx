import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";

type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
};

/** Search input from the Expenses screen (Figma C1/C3): subtle fill at rest; white with a 2 px border/focus outline while focused. */
export function SearchField({ value, onChangeText, placeholder }: SearchFieldProps) {
  const { colors, radius, spacing, typography, minTouchTarget } = useTheme();
  const [focused, setFocused] = useState(false);
  const active = value.length > 0;

  return (
    <View
      style={[
        styles.field,
        {
          minHeight: minTouchTarget,
          gap: spacing.sm,
          paddingLeft: spacing.md,
          borderRadius: radius.md,
          backgroundColor: focused || active ? colors.surface : colors.surfaceSubtle,
          borderColor: focused ? colors.borderFocus : active ? colors.borderInput : "transparent",
        },
      ]}
    >
      <Icon name="search" color={colors.textMuted} size={20} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={placeholder}
        accessibilityRole="search"
        returnKeyType="search"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoCorrect={false}
        style={[typography.body, styles.input, { color: colors.text }]}
      />
      {active ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText("")}
          style={[styles.clear, { width: minTouchTarget, height: minTouchTarget }]}
        >
          <Icon name="x" color={colors.text} size={18} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: "row", alignItems: "center", borderWidth: 2 },
  input: { flex: 1, paddingVertical: 8 },
  clear: { alignItems: "center", justifyContent: "center" },
});
