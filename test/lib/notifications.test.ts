import * as Notifications from "expo-notifications";

import { requestNotificationPermission } from "@/lib/notifications";

jest.mock("expo-notifications", () => ({
  AndroidImportance: { DEFAULT: 5 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  setNotificationChannelAsync: jest.fn(() => Promise.resolve(null)),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
}));

const get = Notifications.getPermissionsAsync as jest.Mock;
const request = Notifications.requestPermissionsAsync as jest.Mock;

const status = (granted: boolean, canAskAgain: boolean) => ({ granted, canAskAgain, status: granted ? "granted" : "undetermined", expires: "never" });

describe("requestNotificationPermission", () => {
  beforeEach(() => jest.clearAllMocks());

  // If notifications are already allowed, the system permission prompt is not shown again.
  it("does not prompt again when permission is already granted", async () => {
    get.mockResolvedValue(status(true, true));
    await expect(requestNotificationPermission()).resolves.toBe("granted");
    expect(request).not.toHaveBeenCalled();
  });

  // If the app may still ask, it shows the system prompt and returns the user's answer.
  it("prompts when it can and reports the answer", async () => {
    get.mockResolvedValue(status(false, true));
    request.mockResolvedValue(status(true, true));
    await expect(requestNotificationPermission()).resolves.toBe("granted");
    request.mockResolvedValue(status(false, true));
    await expect(requestNotificationPermission()).resolves.toBe("denied");
  });

  // If the system will not show the prompt again, the result is blocked, so the app can point the
  // user to Settings instead.
  it("reports blocked when the system will not ask again", async () => {
    get.mockResolvedValue(status(false, false));
    await expect(requestNotificationPermission()).resolves.toBe("blocked");
    expect(request).not.toHaveBeenCalled();
  });

  // If the permission check fails, the result is denied and the app does not crash.
  it("treats a failure as denied instead of throwing", async () => {
    get.mockRejectedValue(new Error("unavailable"));
    await expect(requestNotificationPermission()).resolves.toBe("denied");
  });
});
