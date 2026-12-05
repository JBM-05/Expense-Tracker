import type { ReactNode } from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Text } from "./text";

/** White rounded surface with a 1 px border, used for lists and summaries. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors, radius } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }, style]}>{children}</View>
  );
}

/**
 * Figma Sheet Header: grabber, title and a close button. iOS draws its own
 * grabber (sheetGrabberVisible); Android has none, so it is drawn here.
 */
export function SheetHeader({ title, onClose }: { title: string; onClose: () => void }) {
  const { colors, spacing } = useTheme();
  return (
    <View>
      {Platform.OS === "android" ? (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.grabber, { backgroundColor: colors.borderStrong, marginTop: spacing.sm }]}
        />
      ) : null}
      <View style={[styles.sheetHeader, { paddingLeft: 20, paddingRight: spacing.sm, paddingTop: spacing.md }]}>
        <Text variant="title3" accessibilityRole="header" style={styles.flex}>
          {title}
        </Text>
        <IconButton icon="x" accessibilityLabel="Close" onPress={onClose} color={colors.text} />
      </View>
    </View>
  );
}

/**
 * Round category-coloured badge (Figma Category Icon): a 20 pt glyph in text/on-brand
 * (white in light mode, dark teal on the lighter dark-mode colours). Decorative; the
 * label next to it names the category.
 */
export function IconBadge({ icon, color, size = 40 }: { icon: Parameters<typeof Icon>[0]["name"]; color: string; size?: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Icon name={icon} color={colors.onPrimary} size={20} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, overflow: "hidden" },
  sheetHeader: { flexDirection: "row", alignItems: "center" },
  flex: { flex: 1 },
  badge: { alignItems: "center", justifyContent: "center" },
  grabber: { width: 36, height: 5, borderRadius: 3, alignSelf: "center" },
});
