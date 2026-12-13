import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Text as RNText } from "react-native";

import { groupAmountInput, ungroupAmountInput } from "@/components/ui/amount-card";
import { Banner } from "@/components/ui/banner";
import { Checklist } from "@/components/ui/checklist";
import { Chip } from "@/components/ui/chip";
import { ToggleRow } from "@/components/ui/rows";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SnackbarProvider, useSnackbar } from "@/components/ui/snackbar";

jest.mock("@expo/ui", () => {
  const { View } = jest.requireActual("react-native");
  return { Host: View, Switch: () => null };
});

describe("Chip", () => {
  // A selected chip tells screen readers it is selected, so the state is not shown only by colour,
  // and pressing it calls onPress.
  it("exposes its selected state, not only a colour", async () => {
    const onPress = jest.fn();
    await render(<Chip label="Food" selected onPress={onPress} role="radio" />);
    const chip = screen.getByRole("radio", { name: "Food" });
    expect(chip).toBeSelected();
    await fireEvent.press(chip);
    expect(onPress).toHaveBeenCalled();
  });
});

describe("ToggleRow", () => {
  // A toggle row is one switch named by its visible label, and tapping anywhere on the row toggles it.
  it("is one switch with the visible label, toggled by tapping the row", async () => {
    const onChange = jest.fn();
    await render(<ToggleRow icon="bell" label="Budget alerts (80%)" checked={false} onCheckedChange={onChange} />);
    const row = screen.getByRole("switch", { name: "Budget alerts (80%)" });
    expect(row).not.toBeChecked();
    await fireEvent.press(row);
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("SegmentedControl", () => {
  // The segmented control works as a set of radio buttons: the current option is selected and
  // pressing another reports it.
  it("selects one option", async () => {
    const onChange = jest.fn();
    const options = [
      { value: "newest", label: "Newest" },
      { value: "oldest", label: "Oldest" },
    ] as const;
    await render(<SegmentedControl label="Sort by" options={options} value="newest" onChange={onChange} />);
    expect(screen.getByRole("radio", { name: "Newest" })).toBeSelected();
    await fireEvent.press(screen.getByRole("radio", { name: "Oldest" }));
    expect(onChange).toHaveBeenCalledWith("oldest");
  });
});

describe("Banner and Checklist", () => {
  // Banners are announced as alerts, and checklist items say met or not met, so the meaning is
  // in text, not only in icons or colour.
  it("announce meaning in text", async () => {
    await render(
      <>
        <Banner tone="warning" title="80% of budget used" message="You have 240 LYD left." />
        <Checklist label="Password rules" items={[{ label: "One number", met: true }, { label: "At least 8 characters", met: false }]} />
      </>,
    );
    expect(screen.getByRole("alert")).toBeOnTheScreen();
    expect(screen.getByLabelText("One number, met")).toBeOnTheScreen();
    expect(screen.getByLabelText("At least 8 characters, not met")).toBeOnTheScreen();
  });
});

describe("Snackbar", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  function Trigger({ onAction, onDismiss }: { onAction: () => void; onDismiss: () => void }) {
    const snackbar = useSnackbar();
    return (
      <RNText accessibilityRole="button" onPress={() => snackbar.show({ message: "Expense saved", actionLabel: "Undo", onAction, onDismiss })}>
        Save
      </RNText>
    );
  }

  // Pressing Undo on the snackbar runs the undo action and does not count as a dismissal.
  it("runs Undo when pressed", async () => {
    const onAction = jest.fn();
    const onDismiss = jest.fn();
    await render(
      <SnackbarProvider>
        <Trigger onAction={onAction} onDismiss={onDismiss} />
      </SnackbarProvider>,
    );
    await fireEvent.press(screen.getByText("Save"));
    await fireEvent.press(await screen.findByRole("button", { name: "Undo" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  // The snackbar closes by itself after 5 seconds and reports that it was dismissed.
  it("dismisses after 5 seconds", async () => {
    const onAction = jest.fn();
    const onDismiss = jest.fn();
    await render(
      <SnackbarProvider>
        <Trigger onAction={onAction} onDismiss={onDismiss} />
      </SnackbarProvider>,
    );
    await fireEvent.press(screen.getByText("Save"));
    await act(() => {
      jest.advanceTimersByTime(5_000);
    });
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Expense saved")).toBeNull();
  });
});

describe("groupAmountInput / ungroupAmountInput", () => {
  // Large amounts get thousands separators while typing, and the decimal part is left as typed.
  it("groups the whole part only", () => {
    expect(groupAmountInput("1200")).toBe("1,200");
    expect(groupAmountInput("1234567.5")).toBe("1,234,567.5");
    expect(groupAmountInput("800")).toBe("800");
    expect(groupAmountInput("")).toBe("");
    expect(groupAmountInput("12.")).toBe("12.");
  });

  // Removing the separators gives back exactly what was typed, so the amount saved is the amount entered.
  it("round-trips through ungroup", () => {
    expect(ungroupAmountInput(groupAmountInput("1234567.50"))).toBe("1234567.50");
    expect(ungroupAmountInput("1,2000")).toBe("12000");
  });
});
