import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { TextField } from "@/components/ui/text-field";
import { LoginInputSchema } from "@/contracts/auth";
import { describeRequestError } from "@/lib/api/errors";
import { saveTokens } from "@/lib/auth/session";
import { useAppDispatch } from "@/store/hooks";

import { useLoginMutation } from "../api";
import { signedIn } from "../model/auth-slice";

type LoginFormInput = z.input<typeof LoginInputSchema>;
type LoginFormOutput = z.output<typeof LoginInputSchema>;

export function SignInScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<LoginFormInput, unknown, LoginFormOutput>({
    resolver: zodResolver(LoginInputSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const result = await login(values);
    if (result.data) {
      await saveTokens(result.data);
      dispatch(signedIn(result.data.user));
    } else {
      setFormError(describeRequestError(result.error));
    }
  });

  return (
    <Screen>
      {formError ? <Banner tone="danger" title="Couldn't log in" message={formError} /> : null}
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            label="Email"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="username"
            returnKeyType="next"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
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
      <Button title="Log in" onPress={onSubmit} loading={isLoading || formState.isSubmitting} />
      <Button title="Forgot password?" variant="secondary" onPress={() => router.push("/forgot-password")} />
    </Screen>
  );
}
