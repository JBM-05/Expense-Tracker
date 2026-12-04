import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Text } from "./text";

/** White rounded surface with a hairline border, used for lists and summaries. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors, radius } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }, style]}>{children}</View>
  );
}

/** Figma Sheet Header: title and a close button. The grabber is the native one on iOS. */
export function SheetHeader({ title, onClose }: { title: string; onClose: () => void }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={[styles.sheetHeader, { paddingLeft: spacing.xl, paddingRight: spacing.sm, paddingTop: spacing.md }]}>
      <Text variant="title3" accessibilityRole="header" style={styles.flex}>
        {title}
      </Text>
      <IconButton icon="x" accessibilityLabel="Close" onPress={onClose} color={colors.text} />
    </View>
  );
}

/** Round category-coloured badge with a white icon (Figma Category Icon). Decorative; the label next to it names the category. */
export function IconBadge({ icon, color, size = 40 }: { icon: Parameters<typeof Icon>[0]["name"]; color: string; size?: number }) {
  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Icon name={icon} color="#FFFFFF" size={size / 2} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  sheetHeader: { flexDirection: "row", alignItems: "center" },
  flex: { flex: 1 },
  badge: { alignItems: "center", justifyContent: "center" },
});
