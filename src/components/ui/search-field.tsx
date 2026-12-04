import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";

type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
};

/** Search input from the Expenses screen: subtle fill at rest, brand outline while it has text. */
export function SearchField({ value, onChangeText, placeholder }: SearchFieldProps) {
  const { colors, radius, spacing, typography, minTouchTarget } = useTheme();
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
          backgroundColor: active ? colors.surface : colors.surfaceSubtle,
          borderColor: active ? colors.primary : "transparent",
        },
      ]}
    >
      <Icon name="search" color={colors.textMuted} size={18} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={placeholder}
        accessibilityRole="search"
        returnKeyType="search"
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
  field: { flexDirection: "row", alignItems: "center", borderWidth: 1.5 },
  input: { flex: 1, paddingVertical: 8 },
  clear: { alignItems: "center", justifyContent: "center" },
});
