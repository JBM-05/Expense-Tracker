import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, Platform, Pressable, StyleSheet, View, type TextInput } from "react-native";
import type { z } from "zod";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { TextField } from "@/components/ui/text-field";
import { LoginInputSchema } from "@/contracts/auth";
import { selectBiometricUnlock } from "@/features/settings/model/settings-slice";
import { apiErrorCode, describeRequestError } from "@/lib/api/errors";
import { saveTokens } from "@/lib/auth/session";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

import { useLoginMutation } from "../api";
import { BrandMark } from "../components/brand-mark";
import { signedIn } from "../model/auth-slice";

type LoginFormInput = z.input<typeof LoginInputSchema>;
type LoginFormOutput = z.output<typeof LoginInputSchema>;

const BIOMETRIC_LABEL = Platform.OS === "ios" ? "Unlock with Face ID" : "Unlock with fingerprint";

/** Figma A3 Log in and A4 (wrong password: the message sits under the password field). */
export function SignInScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { spacing } = useTheme();
  const biometricUnlock = useAppSelector(selectBiometricUnlock);
  const [login, { isLoading }] = useLoginMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const passwordRef = useRef<TextInput>(null);

  const { control, handleSubmit, formState, setError } = useForm<LoginFormInput, unknown, LoginFormOutput>({
    resolver: zodResolver(LoginInputSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const result = await login(values);
    if (result.data) {
      await saveTokens(result.data);
      dispatch(signedIn(result.data.user));
    } else if (apiErrorCode(result.error) === "INVALID_CREDENTIALS") {
      setError("password", { message: describeRequestError(result.error) }, { shouldFocus: true });
    } else {
      setFormError(describeRequestError(result.error));
    }
  });

  return (
    <Screen edges={["bottom", "left", "right"]} contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.lg }}>
      <BrandMark size={64} />
      <View style={{ gap: 6 }}>
        <Text variant="title" accessibilityRole="header">
          PocketWise
        </Text>
        <Text color="textMuted">Log an expense in seconds and see where your money goes.</Text>
      </View>
      {formError ? <Banner tone="danger" title="Couldn't log in" message={formError} /> : null}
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
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
            ref={(node) => {
              field.ref(node);
              passwordRef.current = node;
            }}
            label="Password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={onSubmit}
          />
        )}
      />
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push("/forgot-password")}
        hitSlop={12}
        style={styles.forgot}
      >
        <Text variant="callout" color="primaryText">
          Forgot password?
        </Text>
      </Pressable>
      <Button title="Log in" onPress={onSubmit} loading={isLoading || formState.isSubmitting} />
      {biometricUnlock ? (
        <>
          <Text variant="footnote" color="textMuted" style={styles.center}>
            or
          </Text>
          <Button
            title={BIOMETRIC_LABEL}
            variant="secondary"
            onPress={() =>
              // Biometric unlock is wired to expo-local-authentication in Sprint 4.
              Alert.alert(BIOMETRIC_LABEL, "Not available in this preview yet. Log in with your password.")
            }
          />
        </>
      ) : null}
      <View style={styles.spacer} />
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="New to PocketWise? Create an account"
        onPress={() => router.replace("/sign-up")}
        style={[styles.footerLink, { paddingVertical: spacing.md }]}
      >
        <Text variant="subhead" color="textMuted" style={styles.center}>
          New to PocketWise?{" "}
          <Text variant="subhead" color="primaryText" style={styles.strong}>
            Create an account
          </Text>
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  forgot: { alignSelf: "flex-end", minHeight: 44, justifyContent: "center" },
  center: { textAlign: "center" },
  strong: { fontWeight: "600" },
  spacer: { flexGrow: 1 },
  footerLink: { minHeight: 44, justifyContent: "center" },
});
