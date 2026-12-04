import { Stack } from "expo-router";

import { useTheme } from "@/theme/use-theme";

/**
 * Figma flow A. Pushed screens use the native header with a back button and no
 * title (the screen's own large heading names it). The back label follows the
 * design: "Back", or "Log in" when returning to the log-in screen.
 */
export default function AuthLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        title: "",
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primaryText,
        headerBackTitle: "Back",
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="forgot-password" options={{ headerBackTitle: "Log in" }} />
      {/* A6 has no back button: the link is sent, so the way on is "Back to log in". */}
      <Stack.Screen name="check-email" options={{ headerShown: false, gestureEnabled: false }} />
    </Stack>
  );
}
