import type { ReactNode } from "react";
import { RefreshControl, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import { useTheme } from "@/theme/use-theme";

type ScreenProps = {
  children: ReactNode;
  /** Scrollable content keeps every control reachable at large text sizes and in landscape. */
  scroll?: boolean;
  /** Safe-area edges to pad. Screens under a native header or tab bar usually skip "top"/"bottom". */
  edges?: Edge[];
  /** Extra content padding or gap, e.g. the 24 pt side margins of the onboarding frames. */
  contentStyle?: StyleProp<ViewStyle>;
  /** Pull to refresh (scrolling screens only). */
  refreshing?: boolean;
  onRefresh?: () => void;
};

export function Screen({ children, scroll = true, edges = ["left", "right"], contentStyle, refreshing = false, onRefresh }: ScreenProps) {
  const { colors, spacing } = useTheme();
  const content = { padding: spacing.lg, gap: spacing.lg };

  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: colors.background }]}>
      {scroll ? (
        <ScrollView
          // flexGrow lets a flex spacer push actions to the bottom while short content still scrolls when text is large.
          contentContainerStyle={[content, styles.grow, contentStyle]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          automaticallyAdjustKeyboardInsets
          contentInsetAdjustmentBehavior="automatic"
          refreshControl={
            onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} /> : undefined
          }
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fill, content, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
});
