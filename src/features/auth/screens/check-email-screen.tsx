import { useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Screen } from "@/components/ui/screen";
import { useSnackbar } from "@/components/ui/snackbar";
import { Text } from "@/components/ui/text";
import { describeRequestError } from "@/lib/api/errors";
import { useTheme } from "@/theme/use-theme";

import { useForgotPasswordMutation } from "../api";

/** Figma A6 Check your email. */
export function CheckEmailScreen() {
  const router = useRouter();
  const snackbar = useSnackbar();
  const { colors, spacing } = useTheme();
  const { email = "" } = useLocalSearchParams<{ email?: string }>();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const resend = async () => {
    const result = await forgotPassword({ email });
    snackbar.show({ message: "error" in result ? describeRequestError(result.error) : "We sent the link again." });
  };

  return (
    <Screen edges={["top", "bottom", "left", "right"]} contentStyle={[styles.content, { paddingHorizontal: spacing.xl }]}>
      <View style={styles.spacer} />
      <View style={[styles.halo, { backgroundColor: colors.primarySubtle }]}>
        <Icon name="checkCircle" color={colors.primaryText} size={44} />
      </View>
      <Text variant="title3" accessibilityRole="header" style={styles.center}>
        Check your email
      </Text>
      <Text color="textMuted" style={styles.center}>
        {`We sent a reset link to ${email || "your email"}. It expires in 30 minutes. Check your spam folder if you don’t see it.`}
      </Text>
      <View style={styles.spacer} />
      <Button title="Back to log in" style={styles.stretch} onPress={() => router.dismissTo("/sign-in")} />
      <Button title="Resend email" variant="ghost" style={styles.stretch} loading={isLoading} onPress={resend} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: "center" },
  spacer: { flexGrow: 1 },
  halo: { width: 96, height: 96, borderRadius: 48, alignItems: "center", justifyContent: "center" },
  center: { textAlign: "center" },
  stretch: { alignSelf: "stretch" },
});
