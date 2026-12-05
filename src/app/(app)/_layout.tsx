import { Stack } from "expo-router";
import { Platform } from "react-native";

import { selectOnboardingPending } from "@/features/auth/model/auth-slice";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

export default function AppLayout() {
  const onboarding = useAppSelector(selectOnboardingPending);
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primaryText,
        // Figma F8: the Android top app bar title is Title/Medium at regular weight.
        headerTitleStyle: Platform.OS === "android" ? { color: colors.text, fontWeight: "400" } : { color: colors.text },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {/* Right after sign-up: budget (A7) then notifications (A8). The tabs open when both are done or skipped. */}
      <Stack.Protected guard={onboarding}>
        <Stack.Screen name="onboarding/budget" options={{ title: "", headerBackVisible: false, gestureEnabled: false }} />
        <Stack.Screen name="onboarding/notifications" options={{ title: "", headerBackTitle: "Back" }} />
      </Stack.Protected>
      <Stack.Protected guard={!onboarding}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="expense/new" options={{ title: "New expense", presentation: "modal" }} />
        <Stack.Screen name="expense/edit/[id]" options={{ title: "Edit expense", presentation: "modal" }} />
        <Stack.Screen
          name="expense-filter"
          options={{
            presentation: "formSheet",
            headerShown: false,
            sheetGrabberVisible: true,
            sheetAllowedDetents: "fitToContents",
            sheetCornerRadius: 16,
            contentStyle: { backgroundColor: colors.surface },
          }}
        />
        <Stack.Screen
          name="budget"
          options={{
            presentation: "formSheet",
            headerShown: false,
            sheetGrabberVisible: true,
            sheetAllowedDetents: "fitToContents",
            sheetCornerRadius: 16,
            contentStyle: { backgroundColor: colors.surface },
          }}
        />
        <Stack.Screen name="dev" options={{ title: "Developer", headerBackTitle: "Profile" }} />
      </Stack.Protected>
    </Stack>
  );
}
