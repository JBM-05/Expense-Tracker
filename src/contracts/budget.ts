import { z } from "zod";

import { AmountMinorSchema, MonthSchema } from "./common";

/** One budget per user and month, so changing it never rewrites past reports. */
export const BudgetSchema = z.object({
  month: MonthSchema,
  amountMinor: AmountMinorSchema,
});
export type Budget = z.infer<typeof BudgetSchema>;

export const PutBudgetInputSchema = BudgetSchema.pick({ amountMinor: true });
export type PutBudgetInput = z.infer<typeof PutBudgetInputSchema>;
