import { Tabs } from "expo-router";
import type { ComponentProps } from "react";

import { Icon } from "@/components/ui/icon";
import { TabLabel } from "@/components/ui/tab-label";
import { useTheme } from "@/theme/use-theme";

const TABS: { name: string; title: string; icon: ComponentProps<typeof Icon>["name"] }[] = [
  { name: "index", title: "Home", icon: { ios: "house", android: "home" } },
  { name: "expenses", title: "Expenses", icon: { ios: "list.bullet", android: "list" } },
  { name: "reports", title: "Reports", icon: { ios: "chart.pie", android: "pie_chart" } },
  { name: "profile", title: "Profile", icon: { ios: "person", android: "person" } },
];

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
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
            tabBarIcon: ({ color, size }) => <Icon name={tab.icon} color={color} size={size} />,
            tabBarLabel: ({ color, children }) => <TabLabel color={color}>{children}</TabLabel>,
          }}
        />
      ))}
    </Tabs>
  );
}
