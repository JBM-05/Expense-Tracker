import { useState } from "react";

import { useSnackbar } from "@/components/ui/snackbar";
import type { NotificationPrefs } from "@/contracts/auth";
import { useUpdateMeMutation } from "@/features/auth/api";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { useAppSelector } from "@/store/hooks";

const DEFAULT_PREFS: NotificationPrefs = { budgetAlerts: false, dailyReminder: false, reminderTime: "20:00" };

/**
 * The user's notification preferences with optimistic toggles: the switch moves
 * at once, the PATCH /me follows, and a failure puts it back and says so.
 * Scheduling the local notifications themselves arrives in Sprint 4.
 */
export function useNotificationPrefs() {
  const user = useAppSelector(selectCurrentUser);
  const snackbar = useSnackbar();
  const [updateMe] = useUpdateMeMutation();
  const [pending, setPending] = useState<Partial<NotificationPrefs>>({});

  const prefs: NotificationPrefs = { ...DEFAULT_PREFS, ...user?.notifications, ...pending };

  const change = async (patch: Partial<NotificationPrefs>) => {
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
