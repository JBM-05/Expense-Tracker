import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Alert } from "react-native";
import { Provider } from "react-redux";

import { SnackbarProvider } from "@/components/ui/snackbar";
import { signedIn } from "@/features/auth/model/auth-slice";
import { makeStore } from "@/store/store";

import { BudgetSheetScreen } from "@/features/settings/screens/budget-sheet-screen";
import { ProfileScreen } from "@/features/settings/screens/profile-screen";

const mockBack = jest.fn();
const mockDeleteAccount = jest.fn();
const mockPutBudget = jest.fn();
const mockUpdateMe = jest.fn();

// Turning alerts on asks for the system permission first; here the user allows it.
jest.mock("@/lib/notifications", () => ({ requestNotificationPermission: () => Promise.resolve("granted") }));

jest.mock("expo-router", () => ({ useRouter: () => ({ back: mockBack, push: jest.fn() }) }));
jest.mock("expo-localization", () => ({ getCalendars: () => [{ timeZone: "Africa/Tripoli" }] }));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn() }));
jest.mock("@expo/ui", () => {
  const { View } = jest.requireActual("react-native");
  return { Host: View, Switch: () => null };
});
jest.mock("@/features/auth/api", () => ({
  ...jest.requireActual("@/features/auth/api"),
  useDeleteAccountMutation: () => [mockDeleteAccount, { isLoading: false }],
  useUpdateMeMutation: () => [mockUpdateMe],
}));
jest.mock("@/features/dashboard/api", () => ({
  ...jest.requireActual("@/features/dashboard/api"),
  useGetBudgetQuery: () => ({ data: { month: "2026-12", amountMinor: 1_200_000 }, isLoading: false }),
  usePutBudgetMutation: () => [mockPutBudget, { isLoading: false }],
}));

const user = {
  id: "u1",
  name: "Jamal M.",
  email: "jamal@university.edu",
  currency: "LYD",
  timeZone: "Africa/Tripoli",
  notifications: { budgetAlerts: false, dailyReminder: false, reminderTime: "20:00" },
};

async function renderWithStore(element: React.ReactElement) {
  const store = makeStore();
  store.dispatch(signedIn(user));
  await render(
    <Provider store={store}>
      <SnackbarProvider>{element}</SnackbarProvider>
    </Provider>,
  );
  return store;
}

describe("ProfileScreen (E1, E3)", () => {
  beforeEach(() => jest.clearAllMocks());

  // The profile shows the user's initials, email and current monthly budget.
  it("shows the account with initials and the budget", async () => {
    await renderWithStore(<ProfileScreen />);
    expect(screen.getByText("JM", { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText("jamal@university.edu")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Monthly budget, 1,200 LYD" })).toBeOnTheScreen();
  });

  // Delete account first asks for confirmation with Cancel and a destructive Delete button; only
  // after confirming is the account deleted and the user signed out.
  it("deletes the account only after confirming, then signs out", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    mockDeleteAccount.mockResolvedValue({ data: null });
    const store = await renderWithStore(<ProfileScreen />);

    await fireEvent.press(screen.getByRole("button", { name: "Delete account" }));
    expect(alert).toHaveBeenCalledWith("Delete your account?", expect.stringContaining("can’t be undone"), expect.any(Array), { cancelable: true });
    expect(mockDeleteAccount).not.toHaveBeenCalled();

    const buttons = alert.mock.calls[0][2]!;
    expect(buttons.map((button) => [button.text, button.style])).toEqual([
      ["Cancel", "cancel"],
      ["Delete account", "destructive"],
    ]);
    await act(async () => {
      await buttons[1].onPress!();
    });
    expect(mockDeleteAccount).toHaveBeenCalled();
    expect(store.getState().auth.status).toBe("signedOut");
  });

  // If deleting the account fails, for example offline, the user stays signed in and is told it did not work.
  it("stays signed in and explains when deletion fails", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    mockDeleteAccount.mockResolvedValue({ error: { status: "FETCH_ERROR", error: "offline" } });
    const store = await renderWithStore(<ProfileScreen />);
    await fireEvent.press(screen.getByRole("button", { name: "Delete account" }));
    await act(async () => {
      await alert.mock.calls[0][2]![1].onPress!();
    });
    expect(alert).toHaveBeenLastCalledWith("Couldn’t delete your account", expect.any(String));
    expect(store.getState().auth.status).toBe("signedIn");
  });
});

describe("BudgetSheetScreen (E2)", () => {
  beforeEach(() => jest.clearAllMocks());

  // The budget sheet opens on the current budget; choosing a quick amount and turning on the 80% alert
  // saves both, closes the sheet and confirms the new budget.
  it("starts from the current budget and saves a quick pick with the alert setting", async () => {
    mockPutBudget.mockResolvedValue({ data: { month: "2026-12", amountMinor: 1_500_000 } });
    mockUpdateMe.mockResolvedValue({ data: user });
    await renderWithStore(<BudgetSheetScreen />);

    expect(screen.getByLabelText("Monthly budget in LYD")).toHaveDisplayValue("1,200");
    expect(screen.getByRole("radio", { name: "1,200 LYD" })).toBeSelected();

    await fireEvent.press(screen.getByRole("radio", { name: "1,500 LYD" }));
    await fireEvent.press(screen.getByRole("switch", { name: "Alert me at 80%" }));
    await fireEvent.press(screen.getByRole("button", { name: "Save budget" }));

    expect(mockPutBudget).toHaveBeenCalledWith({ month: expect.stringMatching(/^\d{4}-\d{2}$/), amountMinor: 1_500_000 });
    expect(mockUpdateMe).toHaveBeenCalledWith({ notifications: { budgetAlerts: true } });
    expect(mockBack).toHaveBeenCalled();
    expect(await screen.findByText("Budget saved · 1,500 LYD")).toBeOnTheScreen();
  });

  // The budget cannot be saved empty; an error asks for an amount above 0 and nothing is sent.
  it("asks for an amount before saving", async () => {
    await renderWithStore(<BudgetSheetScreen />);
    await fireEvent.changeText(screen.getByLabelText("Monthly budget in LYD"), "");
    await fireEvent.press(screen.getByRole("button", { name: "Save budget" }));
    expect(screen.getByLabelText("Error: Enter an amount above 0.")).toBeOnTheScreen();
    expect(mockPutBudget).not.toHaveBeenCalled();
  });
});
