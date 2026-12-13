import { fireEvent, render, screen } from "@testing-library/react-native";
import { Provider } from "react-redux";

import { signedIn } from "@/features/auth/model/auth-slice";
import { makeStore } from "@/store/store";

import { ReportsScreen } from "@/features/reports/screens/reports-screen";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("expo-localization", () => ({ getCalendars: () => [{ timeZone: "Africa/Tripoli" }] }));
jest.mock("@/features/reports/components/donut-chart", () => ({ DonutChart: () => null }));

let mockSummary: unknown;
jest.mock("@/features/reports/api", () => ({ ...jest.requireActual("@/features/reports/api"), useGetReportSummaryQuery: () => mockSummary }));

async function renderReports() {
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
      <ReportsScreen />
    </Provider>,
  );
}

describe("ReportsScreen (D1)", () => {
  beforeEach(() => mockPush.mockReset());

  // The reports screen (Figma D1) lists every category with its share and amount as text, not only
  // as a chart colour, and tapping one opens that category.
  it("gives every category as text, not only as a colour in the chart", async () => {
    mockSummary = {
      isLoading: false,
      data: {
        month: "2026-12",
        budgetMinor: 1_200_000,
        spentMinor: 744_000,
        byCategory: [
          { category: "food", totalMinor: 310_000, count: 14 },
          { category: "books", totalMinor: 150_000, count: 2 },
          { category: "transport", totalMinor: 120_000, count: 9 },
          { category: "fun", totalMinor: 97_000, count: 3 },
          { category: "bills", totalMinor: 67_000, count: 1 },
        ],
      },
    };
    await renderReports();
    expect(screen.getByText("744 LYD")).toBeOnTheScreen();
    expect(screen.getByText("Food is your biggest category this month (42%).")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Food, 42%, 310.00 LYD" }));
    expect(mockPush).toHaveBeenCalledWith({ pathname: "/reports/[category]", params: { category: "food" } });
  });

  // A month with no spending shows an empty state instead of an empty chart.
  it("shows an empty state for a month with no spending", async () => {
    mockSummary = { isLoading: false, data: { month: "2026-12", budgetMinor: 1_200_000, spentMinor: 0, byCategory: [] } };
    await renderReports();
    expect(screen.getByText("No spending to show yet")).toBeOnTheScreen();
  });

  // When the report fails to load, Try again loads it again.
  it("offers Try again when the report fails", async () => {
    const refetch = jest.fn();
    mockSummary = { isLoading: false, error: { status: "FETCH_ERROR", error: "offline" }, refetch };
    await renderReports();
    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalled();
  });
});
