import { z } from "zod";

import { CurrencySchema, TimeZoneSchema } from "./common";

export const PASSWORD_MIN_LENGTH = 8;

/** Local time of day, "HH:mm". */
export const TimeOfDaySchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use the HH:mm format");

/** Which local notifications the user wants. The app schedules them on the device. */
export const NotificationPrefsSchema = z.object({
  /** Alerts at 80% and 100% of the monthly budget. */
  budgetAlerts: z.boolean(),
  dailyReminder: z.boolean(),
  reminderTime: TimeOfDaySchema,
});
export type NotificationPrefs = z.infer<typeof NotificationPrefsSchema>;

export const UserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  email: z.email(),
  currency: CurrencySchema,
  timeZone: TimeZoneSchema,
  notifications: NotificationPrefsSchema,
});
export type User = z.infer<typeof UserSchema>;

/** PATCH /me. Email and password change through their own endpoints. */
export const UpdateMeInputSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name").max(80),
    currency: CurrencySchema,
    timeZone: TimeZoneSchema,
    notifications: NotificationPrefsSchema.partial(),
  })
  .partial();
export type UpdateMeInput = z.infer<typeof UpdateMeInputSchema>;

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

export const ForgotPasswordInputSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
});
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordInputSchema>;

/** Access token is short-lived; the refresh token rotates on every refresh. */
export const TokenPairSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});
export type TokenPair = z.infer<typeof TokenPairSchema>;

export const AuthResponseSchema = TokenPairSchema.extend({ user: UserSchema });
export type AuthResponse = z.infer<typeof AuthResponseSchema>;
