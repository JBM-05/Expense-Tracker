import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { Provider } from "react-redux";

import { SnackbarProvider } from "@/components/ui/snackbar";
import type { Expense } from "@/contracts/expense";
import { makeStore } from "@/store/store";

import { expensesApi } from "@/features/expenses/api";
import { useDeleteExpenseWithUndo } from "@/features/expenses/hooks/use-delete-expense";

const mockDelete = jest.fn();
jest.mock("@/features/expenses/api", () => ({ ...jest.requireActual("@/features/expenses/api"), useDeleteExpenseMutation: () => [mockDelete] }));

const month = "2026-11";
const lunch: Expense = {
  id: "e1",
  clientId: "00000000-0000-4000-8000-000000000001",
  amountMinor: 18_500,
  category: "food",
  note: "Lunch at campus café",
  occurredAt: "2026-11-15T11:20:00Z",
  updatedAt: "2026-11-15T11:20:00Z",
};
const bus: Expense = { ...lunch, id: "e2", clientId: "00000000-0000-4000-8000-000000000002", category: "transport", note: "Bus pass top-up" };

function DeleteButton() {
  const deleteWithUndo = useDeleteExpenseWithUndo();
  return (
    <Text accessibilityRole="button" onPress={() => deleteWithUndo(lunch, month)}>
      Delete
    </Text>
  );
}

async function setup() {
  const store = makeStore();
  await store.dispatch(expensesApi.util.upsertQueryData("getExpenses", { month }, { items: [lunch, bus] }));
  await store.dispatch(expensesApi.util.upsertQueryData("getExpenses", { month, sort: "newest", limit: 4 }, { items: [lunch, bus] }));
  await render(
    <Provider store={store}>
      <SnackbarProvider>
        <DeleteButton />
      </SnackbarProvider>
    </Provider>,
  );
  const ids = (args: Parameters<typeof expensesApi.endpoints.getExpenses.select>[0]) =>
    expensesApi.endpoints.getExpenses.select(args)(store.getState()).data?.items.map((item) => item.id);
  return { ids };
}

describe("useDeleteExpenseWithUndo", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockDelete.mockReset();
  });
  afterEach(() => jest.useRealTimers());

  // Deleting removes the expense at once from every list for that month, and Undo puts it back
  // without ever calling the server.
  it("removes the expense from every list of its month, and Undo brings it back without a request", async () => {
    const { ids } = await setup();
    await fireEvent.press(screen.getByText("Delete"));
    expect(ids({ month })).toEqual(["e2"]);
    expect(ids({ month, sort: "newest", limit: 4 })).toEqual(["e2"]);

    await fireEvent.press(await screen.findByRole("button", { name: "Undo" }));
    expect(ids({ month })).toEqual(["e1", "e2"]);
    expect(mockDelete).not.toHaveBeenCalled();
  });

  // If the user does not press Undo, the delete is sent to the server when the snackbar closes.
  it("sends the DELETE when the snackbar closes", async () => {
    mockDelete.mockReturnValue({ unwrap: () => Promise.resolve(null) });
    await setup();
    await fireEvent.press(screen.getByText("Delete"));
    await act(() => {
      jest.advanceTimersByTime(5_000);
    });
    expect(mockDelete).toHaveBeenCalledWith({ id: "e1", month });
  });

  // If the server delete fails, the expense comes back in the list and the user is told why.
  it("puts the expense back and says so when the DELETE fails", async () => {
    mockDelete.mockReturnValue({ unwrap: () => Promise.reject(new Error("offline")) });
    const { ids } = await setup();
    await fireEvent.press(screen.getByText("Delete"));
    await act(async () => {
      jest.advanceTimersByTime(5_000);
    });
    expect(ids({ month })).toEqual(["e1", "e2"]);
    expect(await screen.findByText("Couldn’t delete the expense. Check your connection and try again.")).toBeOnTheScreen();
  });
});
