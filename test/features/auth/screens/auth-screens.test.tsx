import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { Provider } from "react-redux";

import { makeStore } from "@/store/store";

import { SignInScreen } from "@/features/auth/screens/sign-in-screen";
import { passwordRules, SignUpScreen } from "@/features/auth/screens/sign-up-screen";

const mockLogin = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));
jest.mock("expo-localization", () => ({ getCalendars: () => [{ timeZone: "Africa/Tripoli" }] }));
jest.mock("@/features/auth/api", () => ({
  ...jest.requireActual("@/features/auth/api"),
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

  // A wrong password shows the error under the password field, as in Figma screen A4, not as a
  // banner, and the typed email and password are sent to log in.
  it("shows a wrong password under the password field (A4), not as a banner", async () => {
    const message = "Incorrect email or password. Try again or reset your password.";
    mockLogin.mockResolvedValue({ error: { status: 401, data: { error: { code: "INVALID_CREDENTIALS", message } } } });
    await renderWithStore(<SignInScreen />);
    await submitLogin();

    expect(await screen.findByLabelText(`Error: ${message}`)).toBeOnTheScreen();
    expect(screen.queryByText("Couldn’t log in")).toBeNull();
    expect(mockLogin).toHaveBeenCalledWith({ email: "jamal@university.edu", password: "wrong-password1" });
  });

  // When the app cannot reach the server, sign-in shows a banner that says to check the connection.
  it("explains a network failure in a banner", async () => {
    mockLogin.mockResolvedValue({ error: { status: "FETCH_ERROR", error: "Network request failed" } });
    await renderWithStore(<SignInScreen />);
    await submitLogin();

    expect(await screen.findByText("Couldn’t log in")).toBeOnTheScreen();
    expect(screen.getByText("Couldn’t reach PocketWise. Check your connection and try again.")).toBeOnTheScreen();
  });

  // The biometric unlock button stays hidden until the user has turned biometric unlock on.
  it("hides the biometric button until biometric unlock is turned on", async () => {
    await renderWithStore(<SignInScreen />);
    expect(screen.queryByRole("button", { name: /Unlock with/ })).toBeNull();
  });
});

describe("password rules", () => {
  // The password rules check at least 8 characters, at least one number, and that the password is not the email.
  it("checks length, a digit and that the password is not the email", () => {
    expect(passwordRules("", "a@b.edu").map((rule) => rule.met)).toEqual([false, false, false]);
    expect(passwordRules("pocket123", "a@b.edu").map((rule) => rule.met)).toEqual([true, true, true]);
    expect(passwordRules("A@b.edu1", "a@b.edu1").map((rule) => rule.met)).toEqual([true, true, false]);
  });

  // On sign-up, screen readers hear each password rule as met or not met, updated while the user types.
  it("are read as met or not met while typing", async () => {
    await renderWithStore(<SignUpScreen />);
    expect(screen.getByLabelText("At least 8 characters, not met")).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText("Password"), "pocket123");
    expect(screen.getByLabelText("At least 8 characters, met")).toBeOnTheScreen();
    expect(screen.getByLabelText("One number, met")).toBeOnTheScreen();
  });
});
