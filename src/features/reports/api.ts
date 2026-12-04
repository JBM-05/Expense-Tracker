import type { Category } from "@/contracts/categories";
import { CategoryReportSchema, ReportSummarySchema, type CategoryReport, type ReportSummary } from "@/contracts/report";
import { api } from "@/lib/api/base-api";

export const reportsApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Budget, total spent and the split by category for one month. */
    getReportSummary: build.query<ReportSummary, string>({
      query: (month) => ({ url: "/reports/summary", params: { month } }),
      responseSchema: ReportSummarySchema,
      providesTags: (_result, _error, month) => [{ type: "Report", id: month }],
    }),
    getCategoryReport: build.query<CategoryReport, { month: string; category: Category }>({
      query: ({ month, category }) => ({ url: `/reports/category/${category}`, params: { month } }),
      responseSchema: CategoryReportSchema,
      providesTags: (_result, _error, { month }) => [{ type: "Report", id: month }],
    }),
  }),
});

export const { useGetReportSummaryQuery, useGetCategoryReportQuery } = reportsApi;
