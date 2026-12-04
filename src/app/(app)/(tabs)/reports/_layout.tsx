import { Stack } from "expo-router";

import { useTheme } from "@/theme/use-theme";

export const unstable_settings = {
  initialRouteName: "index",
};

/** The Reports tab keeps its own stack so the drill-down (Figma D2) keeps the tab bar. */
export default function ReportsLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primaryText,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false, title: "Reports" }} />
      <Stack.Screen name="[category]" options={{ headerBackTitle: "Reports" }} />
    </Stack>
  );
}
