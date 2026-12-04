import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { Category } from "@/contracts/categories";
import type { ExpenseSort } from "@/contracts/expense";

import { connectivityChanged } from "./lifecycle-actions";

export type { ExpenseSort };

export type UiState = {
  /** "YYYY-MM", or null for the current month in the user's time zone. */
  selectedMonth: string | null;
  filters: { categories: Category[]; sort: ExpenseSort; search: string };
  /** Null until the first network report arrives. */
  online: boolean | null;
};

const initialState: UiState = {
  selectedMonth: null,
  filters: { categories: [], sort: "newest", search: "" },
  online: null,
};

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    monthSelected(state, action: PayloadAction<string | null>) {
      state.selectedMonth = action.payload;
    },
    filtersChanged(state, action: PayloadAction<Partial<UiState["filters"]>>) {
      Object.assign(state.filters, action.payload);
    },
    filtersReset(state) {
      state.filters = initialState.filters;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(connectivityChanged, (state, action) => {
      state.online = action.payload;
    });
  },
  selectors: {
    selectSelectedMonth: (state) => state.selectedMonth,
    selectExpenseFilters: (state) => state.filters,
    selectIsOffline: (state) => state.online === false,
  },
});

export const { monthSelected, filtersChanged, filtersReset } = uiSlice.actions;
export const { selectSelectedMonth, selectExpenseFilters, selectIsOffline } = uiSlice.selectors;
