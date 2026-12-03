import { useRouter } from "expo-router";
import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { useAppDispatch } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

import { signedIn } from "../model/auth-slice";

const DEV_PREVIEW_USER = {
  id: "dev-preview",
  name: "Preview",
  email: "preview@example.com",
  currency: "LYD",
  timeZone: "Africa/Tripoli",
  notifications: { budgetAlerts: true, dailyReminder: false, reminderTime: "20:00" },
};

export function WelcomeScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { spacing } = useTheme();

  return (
    <Screen edges={["top", "bottom", "left", "right"]}>
      <View style={{ gap: spacing.md, paddingTop: spacing.xxl }}>
        <Text variant="largeTitle">Know what you have left – every day.</Text>
        <Text color="textMuted">
          PocketWise is a simple budget for students. Log spending in seconds and stay on track until the end of the month.
        </Text>
      </View>
      <View style={{ gap: spacing.md, paddingTop: spacing.xl }}>
        <Button title="Create account" onPress={() => router.push("/sign-up")} />
        <Button title="I already have an account" variant="secondary" onPress={() => router.push("/sign-in")} />
        {__DEV__ ? (
          // Development builds only: browse the signed-in screens before the API exists.
          <Button title="Preview app (dev only)" variant="secondary" onPress={() => dispatch(signedIn(DEV_PREVIEW_USER))} />
        ) : null}
      </View>
    </Screen>
  );
}
