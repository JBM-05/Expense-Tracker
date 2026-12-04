import { fireEvent, render, screen } from "@testing-library/react-native";
import { Provider } from "react-redux";

import type { ExpenseListQuery } from "@/contracts/expense";
import { makeStore } from "@/store/store";

import { ExpenseFilterScreen } from "./expense-filter-screen";

const mockBack = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ back: mockBack }) }));
jest.mock("expo-localization", () => ({ getCalendars: () => [{ timeZone: "Africa/Tripoli" }] }));
// 12 expenses this month, 3 of them food; nothing in other months.
jest.mock("../api", () => ({
  ...jest.requireActual("../api"),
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

  it("Reset clears the draft", async () => {
    await renderSheet();
    await fireEvent.press(screen.getByRole("checkbox", { name: "Food" }));
    await fireEvent.press(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("checkbox", { name: "Food" })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: "This month" })).toBeSelected();
  });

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
