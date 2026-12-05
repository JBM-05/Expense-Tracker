/**
 * Notification permission for the budget alerts and the daily reminder
 * (local notifications only; there is no push). The system prompt is shown
 * only when the user turns notifications on (A8 or a settings switch), never
 * at launch.
 */
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

/** Android channel for budget alerts and reminders. Android 13+ shows no prompt until a channel exists. */
export const REMINDERS_CHANNEL_ID = "budget-alerts";

/** "blocked": the system will not ask again, so only the Settings app can turn notifications on. */
export type NotificationPermission = "granted" | "denied" | "blocked";

function isGranted(status: Notifications.NotificationPermissionsStatus) {
  return status.granted || status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

async function ensureChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(REMINDERS_CHANNEL_ID, {
    name: "Budget alerts and reminders",
    description: "Alerts at 80% and 100% of your budget, and the optional daily reminder.",
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

/** Asks for permission if it can, and says what the user decided. Never throws. */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (Platform.OS === "web") return "denied";
  try {
    await ensureChannel();
    const current = await Notifications.getPermissionsAsync();
    if (isGranted(current)) return "granted";
    if (!current.canAskAgain) return "blocked";
    const result = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
    if (isGranted(result)) return "granted";
    return result.canAskAgain ? "denied" : "blocked";
  } catch {
    return "denied";
  }
}
