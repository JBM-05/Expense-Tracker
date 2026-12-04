import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { StyleSheet, View, type TextInput } from "react-native";
import type { z } from "zod";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Checklist } from "@/components/ui/checklist";
import { StepIndicator } from "@/components/ui/progress";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { TextField } from "@/components/ui/text-field";
import { PASSWORD_MIN_LENGTH, RegisterInputSchema } from "@/contracts/auth";
import { apiErrorCode, describeRequestError } from "@/lib/api/errors";
import { saveTokens } from "@/lib/auth/session";
import { deviceTimeZone } from "@/lib/locale";
import { useAppDispatch } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

import { useRegisterMutation } from "../api";
import { registered } from "../model/auth-slice";

type RegisterFormInput = z.input<typeof RegisterInputSchema>;
type RegisterFormOutput = z.output<typeof RegisterInputSchema>;

/** The live rules under the password field, checked as the user types. */
export function passwordRules(password: string, email: string) {
  return [
    { label: `At least ${PASSWORD_MIN_LENGTH} characters`, met: password.length >= PASSWORD_MIN_LENGTH },
    { label: "One number", met: /\d/.test(password) },
    { label: "Not your email address", met: password.length > 0 && password.toLowerCase() !== email.trim().toLowerCase() },
  ];
}

/** Figma A2 Create account (step 1 of 3). Budget (A7) and notifications (A8) follow. */
export function SignUpScreen() {
  const dispatch = useAppDispatch();
  const { spacing } = useTheme();
  const [register, { isLoading }] = useRegisterMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const { control, handleSubmit, formState, setError } = useForm<RegisterFormInput, unknown, RegisterFormOutput>({
    resolver: zodResolver(RegisterInputSchema),
    // Only LYD is offered for now (A7 shows it); the time zone comes from the device.
    defaultValues: { name: "", email: "", password: "", currency: "LYD", timeZone: deviceTimeZone() },
  });
  const [email, password] = useWatch({ control, name: ["email", "password"] });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const result = await register(values);
    if (result.data) {
      await saveTokens(result.data);
      dispatch(registered(result.data.user));
    } else if (apiErrorCode(result.error) === "EMAIL_TAKEN") {
      setError("email", { message: describeRequestError(result.error) }, { shouldFocus: true });
    } else {
      setFormError(describeRequestError(result.error));
    }
  });

  return (
    <Screen edges={["bottom", "left", "right"]} contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}>
      <StepIndicator step={1} total={3} />
      <Text variant="title" accessibilityRole="header">
        Create your account
      </Text>
      {formError ? <Banner tone="danger" title="Couldn't create your account" message={formError} /> : null}
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            label="Name"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => emailRef.current?.focus()}
          />
        )}
      />
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            ref={(node) => {
              field.ref(node);
              emailRef.current = node;
            }}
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
            textContentType="emailAddress"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
        )}
      />
      <View style={{ gap: spacing.md }}>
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
              autoComplete="new-password"
              textContentType="newPassword"
              passwordRules={`minlength: ${PASSWORD_MIN_LENGTH}; required: digit;`}
              returnKeyType="go"
              onSubmitEditing={onSubmit}
            />
          )}
        />
        <Checklist label="Password rules" items={passwordRules(password ?? "", email ?? "")} />
      </View>
      <View style={styles.spacer} />
      {/* Terms and privacy pages are not published yet; link them here once their URLs exist. */}
      <Text variant="footnote" color="textMuted" style={styles.center}>
        By continuing you agree to the PocketWise Terms of Use and Privacy Policy.
      </Text>
      <Button title="Continue" onPress={onSubmit} loading={isLoading || formState.isSubmitting} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: "center" },
  spacer: { flexGrow: 1 },
});
