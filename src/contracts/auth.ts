import { z } from "zod";

import { CurrencySchema, TimeZoneSchema } from "./common";

export const PASSWORD_MIN_LENGTH = 8;

export const UserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  email: z.email(),
  currency: CurrencySchema,
  timeZone: TimeZoneSchema,
});
export type User = z.infer<typeof UserSchema>;

export const LoginInputSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password"),
});
export type LoginInput = z.infer<typeof LoginInputSchema>;

export const RegisterInputSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name").max(80),
    email: z.email("Enter a valid email address").trim().toLowerCase(),
    password: z
      .string()
      .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
      .regex(/\d/, "Include at least one number"),
    currency: CurrencySchema,
    timeZone: TimeZoneSchema,
  })
  .refine((input) => input.password.toLowerCase() !== input.email, {
    message: "Don't use your email address as the password",
    path: ["password"],
  });
export type RegisterInput = z.infer<typeof RegisterInputSchema>;

/** Access token is short-lived; the refresh token rotates on every refresh. */
export const TokenPairSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});
export type TokenPair = z.infer<typeof TokenPairSchema>;

export const AuthResponseSchema = TokenPairSchema.extend({ user: UserSchema });
export type AuthResponse = z.infer<typeof AuthResponseSchema>;
