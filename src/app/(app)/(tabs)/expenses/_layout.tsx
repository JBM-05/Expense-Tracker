import { Stack } from "expo-router";

import { useTheme } from "@/theme/use-theme";

export const unstable_settings = {
  // A detail opened from Home still has the list underneath, so Back lands on Expenses.
  initialRouteName: "index",
};

/** The Expenses tab keeps its own stack so the tab bar stays visible on the detail (Figma C4). */
export default function ExpensesLayout() {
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
      <Stack.Screen name="index" options={{ headerShown: false, title: "Expenses" }} />
      <Stack.Screen name="[id]" options={{ title: "Expense", headerBackTitle: "Expenses" }} />
    </Stack>
  );
}
