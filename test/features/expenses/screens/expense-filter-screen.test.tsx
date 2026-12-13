import { fireEvent, render, screen } from "@testing-library/react-native";
import { Provider } from "react-redux";

import type { ExpenseListQuery } from "@/contracts/expense";
import { makeStore } from "@/store/store";

import { ExpenseFilterScreen } from "@/features/expenses/screens/expense-filter-screen";

const mockBack = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ back: mockBack }) }));
jest.mock("expo-localization", () => ({ getCalendars: () => [{ timeZone: "Africa/Tripoli" }] }));
// 12 expenses this month, 3 of them food; nothing in other months.
jest.mock("@/features/expenses/api", () => ({
  ...jest.requireActual("@/features/expenses/api"),
  useGetExpensesQuery: ({ category }: ExpenseListQuery) => ({
    isFetching: false,
    data: { items: Array.from({ length: category?.includes("food") ? 3 : 12 }) },
  }),
}));

async function renderSheet() {
  const store = makeStore();
  await render(
    <Provider store={store}>
      <ExpenseFilterScreen />
    </Provider>,
  );
  return store;
}

describe("ExpenseFilterScreen (C2)", () => {
  beforeEach(() => mockBack.mockReset());

  // The filter sheet (Figma C2) updates the result count as choices change, but applies them to the
  // list only when Show is pressed, then closes.
  it("counts results live and applies the choices only on Show", async () => {
    const store = await renderSheet();
    expect(screen.getByRole("button", { name: "Show 12 results" })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("checkbox", { name: "Food" }));
    await fireEvent.press(screen.getByRole("radio", { name: "Amount" }));
    expect(screen.getByRole("checkbox", { name: "Food" })).toBeChecked();
    expect(store.getState().ui.filters).toMatchObject({ categories: [], sort: "newest" });

    await fireEvent.press(screen.getByRole("button", { name: "Show 3 results" }));
    expect(store.getState().ui.filters).toMatchObject({ categories: ["food"], sort: "amount" });
    expect(store.getState().ui.selectedMonth).toBeNull();
    expect(mockBack).toHaveBeenCalled();
  });

  // Reset clears the choices made in the sheet back to the defaults.
  it("Reset clears the draft", async () => {
    await renderSheet();
    await fireEvent.press(screen.getByRole("checkbox", { name: "Food" }));
    await fireEvent.press(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("checkbox", { name: "Food" })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: "This month" })).toBeSelected();
  });

  // Custom lets the user step back to a month earlier than last month.
  it("picks an earlier month with Custom", async () => {
    const store = await renderSheet();
    await fireEvent.press(screen.getByRole("radio", { name: "Last month" }));
    await fireEvent.press(screen.getByRole("button", { name: "Show 12 results" }));
    const lastMonth = store.getState().ui.selectedMonth;
    expect(lastMonth).toMatch(/^\d{4}-\d{2}$/);

    await fireEvent.press(screen.getByRole("radio", { name: "Custom" }));
    await fireEvent.press(screen.getByRole("button", { name: "Previous month" }));
    await fireEvent.press(screen.getByRole("button", { name: "Show 12 results" }));
    expect(store.getState().ui.selectedMonth! < lastMonth!).toBe(true);
  });
});
