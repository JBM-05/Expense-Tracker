import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/ui/icon";
import { TAB_BAR_HEIGHT, TabLabel } from "@/components/ui/tab-label";
import { useTheme } from "@/theme/use-theme";

const TABS: { name: string; title: string; icon: ComponentProps<typeof Icon>["name"] }[] = [
  { name: "index", title: "Home", icon: { ios: "house", android: "home" } },
  { name: "expenses", title: "Expenses", icon: { ios: "list.bullet", android: "list" } },
  { name: "reports", title: "Reports", icon: { ios: "chart.pie", android: "pie_chart" } },
  { name: "profile", title: "Profile", icon: { ios: "person", android: "person" } },
];

const ANDROID = Platform.OS === "android";

/**
 * iOS: the standard tab bar (Figma B1). Android: the Material 3 navigation bar
 * (Figma F7) with a 64×32 active indicator behind the icon and the active label
 * in text/primary. The active state is also carried by weight and the indicator,
 * not by colour alone.
 */
export default function TabsLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: ANDROID ? colors.text : colors.primaryText,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: ANDROID
          ? { backgroundColor: colors.surfaceSubtle, borderTopWidth: 0, elevation: 0, height: TAB_BAR_HEIGHT + insets.bottom, paddingTop: 12, paddingBottom: 16 + insets.bottom }
          : { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarIconStyle: ANDROID ? styles.androidIcon : undefined,
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            // Every tab draws its own large title (Figma B1, C1, D1, E1); Expenses and Reports also have their own stacks.
            headerShown: false,
            // Explicit label: otherwise the decorative icon adds an empty part (", Home").
            tabBarAccessibilityLabel: tab.title,
            tabBarIcon: ({ color, size, focused }) =>
              ANDROID ? (
                <View style={[styles.indicator, focused && { backgroundColor: colors.primarySubtle }]}>
                  <Icon name={tab.icon} color={focused ? colors.primaryText : colors.textMuted} size={24} />
                </View>
              ) : (
                <Icon name={tab.icon} color={color} size={size} />
              ),
            tabBarLabel: ({ color, focused, children }) => (
              <TabLabel color={color} focused={focused}>
                {children}
              </TabLabel>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  androidIcon: { width: 64, height: 32, marginBottom: 4 },
  indicator: { width: 64, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
});
