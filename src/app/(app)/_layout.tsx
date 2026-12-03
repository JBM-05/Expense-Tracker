import { Stack } from "expo-router";

export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="expense/new" options={{ title: "New expense", presentation: "modal" }} />
      <Stack.Screen name="expense/[id]" options={{ title: "Expense" }} />
    </Stack>
  );
}
