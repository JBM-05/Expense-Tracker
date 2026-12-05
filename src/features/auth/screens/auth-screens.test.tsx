import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { Provider } from "react-redux";

import { makeStore } from "@/store/store";

import { SignInScreen } from "./sign-in-screen";
import { passwordRules, SignUpScreen } from "./sign-up-screen";

const mockLogin = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));
jest.mock("expo-localization", () => ({ getCalendars: () => [{ timeZone: "Africa/Tripoli" }] }));
jest.mock("../api", () => ({
  ...jest.requireActual("../api"),
  useLoginMutation: () => [mockLogin, { isLoading: false }],
  useRegisterMutation: () => [jest.fn(), { isLoading: false }],
}));

function renderWithStore(ui: ReactElement) {
  return render(<Provider store={makeStore()}>{ui}</Provider>);
}

async function submitLogin() {
  await fireEvent.changeText(screen.getByLabelText("University email"), "jamal@university.edu");
  await fireEvent.changeText(screen.getByLabelText("Password"), "wrong-password1");
  await fireEvent.press(screen.getByRole("button", { name: "Log in" }));
}

describe("SignInScreen", () => {
  beforeEach(() => mockLogin.mockReset());

  it("shows a wrong password under the password field (A4), not as a banner", async () => {
    const message = "Incorrect email or password. Try again or reset your password.";
    mockLogin.mockResolvedValue({ error: { status: 401, data: { error: { code: "INVALID_CREDENTIALS", message } } } });
    await renderWithStore(<SignInScreen />);
    await submitLogin();

    expect(await screen.findByLabelText(`Error: ${message}`)).toBeOnTheScreen();
    expect(screen.queryByText("Couldn’t log in")).toBeNull();
    expect(mockLogin).toHaveBeenCalledWith({ email: "jamal@university.edu", password: "wrong-password1" });
  });

  it("explains a network failure in a banner", async () => {
    mockLogin.mockResolvedValue({ error: { status: "FETCH_ERROR", error: "Network request failed" } });
    await renderWithStore(<SignInScreen />);
    await submitLogin();

    expect(await screen.findByText("Couldn’t log in")).toBeOnTheScreen();
    expect(screen.getByText("Couldn’t reach PocketWise. Check your connection and try again.")).toBeOnTheScreen();
  });

  it("hides the biometric button until biometric unlock is turned on", async () => {
    await renderWithStore(<SignInScreen />);
    expect(screen.queryByRole("button", { name: /Unlock with/ })).toBeNull();
  });
});

describe("password rules", () => {
  it("checks length, a digit and that the password is not the email", () => {
    expect(passwordRules("", "a@b.edu").map((rule) => rule.met)).toEqual([false, false, false]);
    expect(passwordRules("pocket123", "a@b.edu").map((rule) => rule.met)).toEqual([true, true, true]);
    expect(passwordRules("A@b.edu1", "a@b.edu1").map((rule) => rule.met)).toEqual([true, true, false]);
  });

  it("are read as met or not met while typing", async () => {
    await renderWithStore(<SignUpScreen />);
    expect(screen.getByLabelText("At least 8 characters, not met")).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText("Password"), "pocket123");
    expect(screen.getByLabelText("At least 8 characters, met")).toBeOnTheScreen();
    expect(screen.getByLabelText("One number, met")).toBeOnTheScreen();
  });
});
