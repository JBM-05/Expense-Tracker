import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { ActionSheetIOS } from "react-native";
import { Provider } from "react-redux";

import { SnackbarProvider } from "@/components/ui/snackbar";
import type { Expense } from "@/contracts/expense";
import { signedIn } from "@/features/auth/model/auth-slice";
import { makeStore } from "@/store/store";

import { ExpenseDetailScreen } from "@/features/expenses/screens/expense-detail-screen";

const mockBack = jest.fn();
const mockPush = jest.fn();
const mockDelete = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ back: mockBack, push: mockPush }), Stack: { Screen: () => null } }));
jest.mock("expo-localization", () => ({ getCalendars: () => [{ timeZone: "Africa/Tripoli" }] }));

const lunch: Expense = {
  id: "e1",
  clientId: "00000000-0000-4000-8000-000000000001",
  amountMinor: 18_500,
  category: "food",
  note: "Lunch at campus café",
  occurredAt: "2026-11-15T11:20:00Z",
  updatedAt: "2026-11-15T11:20:00Z",
  receiptId: "r1",
};
jest.mock("@/features/expenses/api", () => ({
  ...jest.requireActual("@/features/expenses/api"),
  useGetExpenseQuery: () => ({ data: lunch, isLoading: false }),
  useAttachReceiptMutation: () => [jest.fn(), { isLoading: false }],
  useRemoveReceiptMutation: () => [jest.fn(), { isLoading: false }],
  useDeleteExpenseMutation: () => [mockDelete],
}));

async function renderDetail() {
  const store = makeStore();
  store.dispatch(
    signedIn({
      id: "u1",
      name: "Jamal M.",
      email: "jamal@university.edu",
      currency: "LYD",
      timeZone: "Africa/Tripoli",
      notifications: { budgetAlerts: true, dailyReminder: false, reminderTime: "20:00" },
    }),
  );
  await render(
    <Provider store={store}>
      <SnackbarProvider>
        <ExpenseDetailScreen id="e1" />
      </SnackbarProvider>
    </Provider>,
  );
}

describe("ExpenseDetailScreen (C4, C5)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDelete.mockReturnValue({ unwrap: () => Promise.resolve(null) });
  });

  // Expense detail (Figma C4) shows the amount, category, date and the attached receipt with
  // buttons to retake or remove it.
  it("shows the amount, category, date and receipt", async () => {
    await renderDetail();
    expect(screen.getByLabelText("Lunch at campus café, 18.50 LYD, Food")).toBeOnTheScreen();
    expect(screen.getByLabelText("Category, Food")).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Date, .*1:20 PM$/)).toBeOnTheScreen();
    expect(screen.getByText("Receipt attached")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Retake receipt photo" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Remove receipt photo" })).toBeOnTheScreen();
  });

  // Delete asks for confirmation with the Figma wording (C5); after confirming, the screen closes
  // and a snackbar offers Undo.
  it("confirms with the Figma copy, then goes back and offers Undo", async () => {
    const sheet = jest.spyOn(ActionSheetIOS, "showActionSheetWithOptions").mockImplementation(() => undefined);
    await renderDetail();
    await fireEvent.press(screen.getByRole("button", { name: "Delete expense" }));

    expect(sheet).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Delete this expense?",
        message: "Lunch at campus café – 18.50 LYD will be removed. You can undo for 5 seconds.",
        options: ["Delete expense", "Cancel"],
        destructiveButtonIndex: 0,
      }),
      expect.any(Function),
    );
    expect(mockBack).not.toHaveBeenCalled();

    const choose = sheet.mock.calls[0][1];
    await act(() => choose(0));
    expect(mockBack).toHaveBeenCalled();
    expect(await screen.findByText("Expense deleted")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Undo" })).toBeOnTheScreen();
  });
});
