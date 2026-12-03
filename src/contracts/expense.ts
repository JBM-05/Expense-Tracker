import { z } from "zod";

import { CategorySchema } from "./categories";
import { AmountMinorSchema, IsoDateTimeSchema, MonthSchema } from "./common";

export const NOTE_MAX_LENGTH = 140;

export const ExpenseSchema = z.object({
  id: z.string().min(1),
  /** Generated on the device; unique per user so offline replays are idempotent. */
  clientId: z.uuid(),
  amountMinor: AmountMinorSchema.positive(),
  category: CategorySchema,
  note: z.string().max(NOTE_MAX_LENGTH).optional(),
  /** UTC instant of the purchase. */
  occurredAt: IsoDateTimeSchema,
  updatedAt: IsoDateTimeSchema,
  deletedAt: IsoDateTimeSchema.nullish(),
  receiptId: z.string().nullish(),
});
export type Expense = z.infer<typeof ExpenseSchema>;

export const CreateExpenseInputSchema = ExpenseSchema.pick({
  clientId: true,
  amountMinor: true,
  category: true,
  note: true,
  occurredAt: true,
  updatedAt: true,
});
export type CreateExpenseInput = z.infer<typeof CreateExpenseInputSchema>;

export const UpdateExpenseInputSchema = CreateExpenseInputSchema.omit({ clientId: true })
  .partial()
  .required({ updatedAt: true });
export type UpdateExpenseInput = z.infer<typeof UpdateExpenseInputSchema>;

export const ExpenseListSchema = z.object({ items: z.array(ExpenseSchema) });
export type ExpenseList = z.infer<typeof ExpenseListSchema>;

export const EXPENSE_SORTS = ["newest", "oldest", "amount"] as const;
export const ExpenseSortSchema = z.enum(EXPENSE_SORTS);
export type ExpenseSort = z.infer<typeof ExpenseSortSchema>;

/** GET /expenses query. `category` may repeat; `q` matches the note, category name or amount. */
export const ExpenseListQuerySchema = z.object({
  month: MonthSchema,
  category: z.array(CategorySchema).optional(),
  q: z.string().trim().max(NOTE_MAX_LENGTH).optional(),
  sort: ExpenseSortSchema.optional(),
  limit: z.number().int().min(1).max(500).optional(),
});
export type ExpenseListQuery = z.infer<typeof ExpenseListQuerySchema>;
