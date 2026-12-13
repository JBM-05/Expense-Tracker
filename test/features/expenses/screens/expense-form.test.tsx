import { fireEvent, render, screen } from "@testing-library/react-native";
import { Provider } from "react-redux";

import { SnackbarProvider } from "@/components/ui/snackbar";
import { signedIn } from "@/features/auth/model/auth-slice";
import { makeStore } from "@/store/store";

import { ExpenseForm } from "@/features/expenses/screens/expense-form";

const mockCreate = jest.fn();
const mockDelete = jest.fn();
const mockAttach = jest.fn();
const mockBack = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({ back: mockBack, push: jest.fn() }),
  Stack: { Screen: () => null },
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => "11111111-1111-4111-8111-111111111111" }));
jest.mock("expo-localization", () => ({ getCalendars: () => [{ timeZone: "Africa/Tripoli" }] }));
jest.mock("@expo/ui/community/datetime-picker", () => ({ DateTimePicker: () => null }));
jest.mock("@/features/expenses/api", () => ({
  ...jest.requireActual("@/features/expenses/api"),
  useCreateExpenseMutation: () => [mockCreate],
  useUpdateExpenseMutation: () => [jest.fn()],
  useDeleteExpenseMutation: () => [mockDelete],
  useAttachReceiptMutation: () => [mockAttach],
  useRemoveReceiptMutation: () => [jest.fn()],
}));

const user = {
  id: "u1",
  name: "Jamal M.",
  email: "jamal@university.edu",
  currency: "LYD",
  timeZone: "Africa/Tripoli",
  notifications: { budgetAlerts: true, dailyReminder: false, reminderTime: "20:00" },
};

async function renderForm() {
  const store = makeStore();
  store.dispatch(signedIn(user));
  await render(
    <Provider store={store}>
      <SnackbarProvider>
        <ExpenseForm mode="create" />
      </SnackbarProvider>
    </Provider>,
  );
}

describe("ExpenseForm (create)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreate.mockResolvedValue({ data: { id: "exp_1" } });
  });

  // The expense cannot be saved without an amount; an error says what to enter and nothing is sent.
  it("asks for an amount before saving", async () => {
    await renderForm();
    await fireEvent.press(screen.getByRole("button", { name: "Save expense" }));
    expect(screen.getByLabelText("Error: Enter the amount you spent.")).toBeOnTheScreen();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  // An amount with more decimals than LYD shows (3 instead of 2) gets an error with an example.
  it("rejects more decimals than LYD shows", async () => {
    await renderForm();
    await fireEvent.changeText(screen.getByLabelText("Amount in LYD"), "18.505");
    await fireEvent.press(screen.getByRole("button", { name: "Save expense" }));
    expect(screen.getByLabelText("Error: Enter an amount like 18.50, with at most 2 decimals.")).toBeOnTheScreen();
  });

  // Saving (Figma B5) sends the amount in minor units with Food chosen by default and a trimmed note,
  // closes the form, confirms the amount, and Undo deletes the new expense.
  it("saves in minor units with Food preselected, then offers Undo (B5)", async () => {
    await renderForm();
    await fireEvent.changeText(screen.getByLabelText("Amount in LYD"), "18.50");
    await fireEvent.changeText(screen.getByLabelText("Note (optional)"), " Lunch at campus café ");
    await fireEvent.press(screen.getByRole("button", { name: "Save expense" }));

    expect(mockCreate).toHaveBeenCalledWith({
      body: expect.objectContaining({
        clientId: "11111111-1111-4111-8111-111111111111",
        amountMinor: 18_500,
        category: "food",
        note: "Lunch at campus café",
      }),
      month: expect.stringMatching(/^\d{4}-\d{2}$/),
    });
    expect(mockBack).toHaveBeenCalled();
    expect(await screen.findByText("Expense saved · −18.50 LYD")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Undo" }));
    expect(mockDelete).toHaveBeenCalledWith({ id: "exp_1", month: expect.any(String) });
  });

  // A receipt photo added to the form (Figma B3) is uploaded right after the expense is saved.
  it("uploads the receipt after saving when one is attached (B3)", async () => {
    await renderForm();
    await fireEvent.changeText(screen.getByLabelText("Amount in LYD"), "7");
    await fireEvent.press(screen.getByRole("radio", { name: "Transport" }));
    await fireEvent.press(screen.getByRole("button", { name: "Add receipt photo" }));
    expect(screen.getByText("Receipt attached")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Save expense" }));

    expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({ body: expect.objectContaining({ amountMinor: 7_000, category: "transport" }) }));
    expect(mockAttach).toHaveBeenCalledWith({ id: "exp_1" });
  });

  // If saving fails, for example offline, the form stays open and shows the error, so nothing typed is lost.
  it("shows the request error and stays open", async () => {
    mockCreate.mockResolvedValue({ error: { status: "FETCH_ERROR", error: "offline" } });
    await renderForm();
    await fireEvent.changeText(screen.getByLabelText("Amount in LYD"), "10");
    await fireEvent.press(screen.getByRole("button", { name: "Save expense" }));
    expect(await screen.findByText("Couldn’t save the expense")).toBeOnTheScreen();
    expect(mockBack).not.toHaveBeenCalled();
  });
});
