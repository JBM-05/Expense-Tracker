import { StyleSheet, View } from "react-native";

import { Chip } from "@/components/ui/chip";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme/use-theme";

import { CATEGORIES, CATEGORY_META, type Category } from "../model/categories";

/** One-of-six category chips (Figma B2). Selection shows a check icon, not only colour. */
export function CategoryPicker({ value, onChange }: { value: Category; onChange: (category: Category) => void }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="callout" color="textMuted" accessibilityRole="header">
        Category
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Category" style={[styles.chips, { gap: spacing.sm }]}>
        {CATEGORIES.map((category) => (
          <Chip
            key={category}
            role="radio"
            label={CATEGORY_META[category].label}
            selected={value === category}
            onPress={() => onChange(category)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap" },
});
