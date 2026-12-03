import { BudgetSchema, type Budget, type PutBudgetInput } from "@/contracts/budget";
import { api } from "@/lib/api/base-api";

export const budgetApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** 404 means the user has never set a budget (new account). */
    getBudget: build.query<Budget, string>({
      query: (month) => `/budgets/${month}`,
      responseSchema: BudgetSchema,
      providesTags: (_result, _error, month) => [{ type: "Budget", id: month }],
    }),
    /** Changes this month and later ones; past months keep their budget. */
    putBudget: build.mutation<Budget, { month: string } & PutBudgetInput>({
      query: ({ month, ...body }) => ({ url: `/budgets/${month}`, method: "PUT", body }),
      responseSchema: BudgetSchema,
      invalidatesTags: ["Budget", "Report"],
    }),
  }),
});

export const { useGetBudgetQuery, usePutBudgetMutation } = budgetApi;
