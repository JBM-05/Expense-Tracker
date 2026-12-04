import { StyleSheet, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { useTheme } from "@/theme/use-theme";

/** The PocketWise mark: a wallet on a brand-coloured rounded square. Decorative. */
export function BrandMark({ size = 80 }: { size?: 64 | 80 }) {
  const { colors, radius } = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.mark, { width: size, height: size, borderRadius: size === 80 ? radius.xl : radius.lg, backgroundColor: colors.primary }]}
    >
      <Icon name="wallet" color={colors.onPrimary} size={size / 2} />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: { alignItems: "center", justifyContent: "center" },
});
