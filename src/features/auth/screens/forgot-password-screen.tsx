import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import type { z } from "zod";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { TextField } from "@/components/ui/text-field";
import { ForgotPasswordInputSchema } from "@/contracts/auth";
import { describeRequestError } from "@/lib/api/errors";
import { useTheme } from "@/theme/use-theme";

import { useForgotPasswordMutation } from "../api";

type ForgotFormInput = z.input<typeof ForgotPasswordInputSchema>;
type ForgotFormOutput = z.output<typeof ForgotPasswordInputSchema>;

/** Figma A5 Forgot password. The API answers the same whether or not the email has an account. */
export function ForgotPasswordScreen() {
  const router = useRouter();
  const { spacing } = useTheme();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<ForgotFormInput, unknown, ForgotFormOutput>({
    resolver: zodResolver(ForgotPasswordInputSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const result = await forgotPassword(values);
    if ("error" in result) {
      setFormError(describeRequestError(result.error));
      return;
    }
    router.push({ pathname: "/check-email", params: { email: values.email } });
  });

  return (
    <Screen edges={["bottom", "left", "right"]} contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}>
      <Text variant="title" accessibilityRole="header">
        Reset your password
      </Text>
      <Text color="textMuted">Enter the email you signed up with. We’ll send you a link to choose a new password.</Text>
      {formError ? <Banner tone="danger" title="Couldn’t send the link" message={formError} /> : null}
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            label="University email"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            placeholder="name@university.edu"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="username"
            returnKeyType="send"
            onSubmitEditing={onSubmit}
          />
        )}
      />
      <View style={styles.spacer} />
      <Button title="Send reset link" onPress={onSubmit} loading={isLoading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  spacer: { flexGrow: 1 },
});
