import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme/use-theme";

import { BrandMark } from "../components/brand-mark";
import { IconLine } from "../components/icon-line";

/** Figma A1 Welcome. */
export function WelcomeScreen() {
  const router = useRouter();
  const { spacing } = useTheme();

  return (
    <Screen edges={["top", "bottom", "left", "right"]} contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: 56, gap: 20 }}>
      <BrandMark />
      <Text variant="title" accessibilityRole="header">
        Know what you have left – every day.
      </Text>
      <Text color="textMuted">
        PocketWise is a simple budget for students. Log spending in seconds and stay on track until the end of the month.
      </Text>
      <View style={{ gap: 14, paddingTop: spacing.sm }}>
        <IconLine icon="plus">Log a purchase in under 10 seconds</IconLine>
        <IconLine icon="pieChart">See what’s left, not just what’s spent</IconLine>
        <IconLine icon="lock">Works offline – no bank access needed</IconLine>
      </View>
      <View style={styles.spacer} />
      <Button title="Create account" onPress={() => router.push("/sign-up")} />
      <Button title="I already have an account" variant="ghost" onPress={() => router.push("/sign-in")} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  spacer: { flexGrow: 1 },
});
