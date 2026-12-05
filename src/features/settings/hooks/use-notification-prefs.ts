import { useState } from "react";
import { Alert, Linking } from "react-native";

import { useSnackbar } from "@/components/ui/snackbar";
import type { NotificationPrefs } from "@/contracts/auth";
import { useUpdateMeMutation } from "@/features/auth/api";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { requestNotificationPermission } from "@/lib/notifications";
import { useAppSelector } from "@/store/hooks";

const DEFAULT_PREFS: NotificationPrefs = { budgetAlerts: false, dailyReminder: false, reminderTime: "20:00" };

/**
 * The user's notification preferences with optimistic toggles: the switch moves
 * at once, the PATCH /me follows, and a failure puts it back and says so.
 * Turning an alert on first asks for the system permission; if the user says no,
 * the switch stays off (and a blocked permission offers the Settings app).
 * Scheduling the local notifications themselves arrives in Sprint 4.
 */
export function useNotificationPrefs() {
  const user = useAppSelector(selectCurrentUser);
  const snackbar = useSnackbar();
  const [updateMe] = useUpdateMeMutation();
  const [pending, setPending] = useState<Partial<NotificationPrefs>>({});

  const prefs: NotificationPrefs = { ...DEFAULT_PREFS, ...user?.notifications, ...pending };

  const change = async (patch: Partial<NotificationPrefs>) => {
    if (patch.budgetAlerts === true || patch.dailyReminder === true) {
      const permission = await requestNotificationPermission();
      if (permission !== "granted") {
        if (permission === "blocked") {
          Alert.alert("Notifications are off", "To get budget alerts and reminders, allow notifications for PocketWise in Settings.", [
            { text: "Not now", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]);
        }
        return false;
      }
    }
    setPending((current) => ({ ...current, ...patch }));
    const result = await updateMe({ notifications: patch });
    setPending((current) => {
      const next = { ...current };
      for (const key of Object.keys(patch) as (keyof NotificationPrefs)[]) delete next[key];
      return next;
    });
    if ("error" in result) snackbar.show({ message: "Couldn't save that setting. Check your connection and try again.", tone: "info" });
    return !("error" in result);
  };

  return { prefs, change };
}
