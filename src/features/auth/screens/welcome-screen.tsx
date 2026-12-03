import { useRouter } from "expo-router";
import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme/use-theme";

export function WelcomeScreen() {
  const router = useRouter();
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
      </View>
    </Screen>
  );
}
