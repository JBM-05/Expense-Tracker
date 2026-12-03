import {
  ExpenseListSchema,
  ExpenseSchema,
  type CreateExpenseInput,
  type Expense,
  type ExpenseList,
  type ExpenseListQuery,
  type UpdateExpenseInput,
} from "@/contracts/expense";
import { api } from "@/lib/api/base-api";

/** List tags carry the month, so a change refreshes only that month's lists and reports. */
export const listTag = (month: string) => ({ type: "Expense" as const, id: `LIST-${month}` });
const reportTag = (month: string) => ({ type: "Report" as const, id: month });
const monthTags = (months: string[]) => [...new Set(months)].flatMap((month) => [listTag(month), reportTag(month)]);

export const expensesApi = api.injectEndpoints({
  endpoints: (build) => ({
    getExpenses: build.query<ExpenseList, ExpenseListQuery>({
      query: ({ category, ...rest }) => ({
        url: "/expenses",
        params: { ...rest, category: category?.length ? category.join(",") : undefined },
      }),
      responseSchema: ExpenseListSchema,
      providesTags: (result, _error, { month }) => [
        listTag(month),
        ...(result?.items.map((expense) => ({ type: "Expense" as const, id: expense.id })) ?? []),
      ],
    }),
    getExpense: build.query<Expense, string>({
      query: (id) => `/expenses/${encodeURIComponent(id)}`,
      responseSchema: ExpenseSchema,
      providesTags: (_result, _error, id) => [{ type: "Expense", id }],
    }),
    /** `month` is the expense's month in the user's time zone. */
    createExpense: build.mutation<Expense, { body: CreateExpenseInput; month: string }>({
      query: ({ body }) => ({ url: "/expenses", method: "POST", body }),
      responseSchema: ExpenseSchema,
      invalidatesTags: (_result, _error, { month }) => monthTags([month]),
    }),
    /** `months` lists the old and new month when the date moves across months. */
    updateExpense: build.mutation<Expense, { id: string; body: UpdateExpenseInput; months: string[] }>({
      query: ({ id, body }) => ({ url: `/expenses/${encodeURIComponent(id)}`, method: "PATCH", body }),
      responseSchema: ExpenseSchema,
      invalidatesTags: (_result, _error, { id, months }) => [{ type: "Expense", id }, ...monthTags(months)],
    }),
    deleteExpense: build.mutation<null, { id: string; month: string }>({
      query: ({ id }) => ({ url: `/expenses/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, { id, month }) => [{ type: "Expense", id }, ...monthTags([month])],
    }),
    attachReceipt: build.mutation<Expense, { id: string }>({
      query: ({ id }) => ({ url: `/expenses/${encodeURIComponent(id)}/receipt`, method: "POST" }),
      responseSchema: ExpenseSchema,
      invalidatesTags: (_result, _error, { id }) => [{ type: "Expense", id }],
    }),
    removeReceipt: build.mutation<Expense, { id: string }>({
      query: ({ id }) => ({ url: `/expenses/${encodeURIComponent(id)}/receipt`, method: "DELETE" }),
      responseSchema: ExpenseSchema,
      invalidatesTags: (_result, _error, { id }) => [{ type: "Expense", id }],
    }),
  }),
});

export const {
  useGetExpensesQuery,
  useGetExpenseQuery,
  useCreateExpenseMutation,
  useUpdateExpenseMutation,
  useDeleteExpenseMutation,
  useAttachReceiptMutation,
  useRemoveReceiptMutation,
} = expensesApi;
