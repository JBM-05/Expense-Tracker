import { RowGroup, SectionLabel, ToggleRow } from "@/components/ui/rows";

import { useNotificationPrefs } from "../hooks/use-notification-prefs";
import { formatTimeOfDay } from "../model/labels";
import { BiometricRow } from "./biometric-row";
import { BudgetRow } from "./budget-row";

/** The SETTINGS group under the Reports chart (Figma D1). */
export function QuickSettings() {
  const { prefs, change } = useNotificationPrefs();
  return (
    <>
      <SectionLabel>Settings</SectionLabel>
      <RowGroup>
        <BudgetRow appearance="settings" />
        <ToggleRow icon="bell" label="Budget alerts (80%)" checked={prefs.budgetAlerts} onCheckedChange={(budgetAlerts) => change({ budgetAlerts })} />
        <ToggleRow
          icon="calendar"
          label="Daily reminder"
          value={formatTimeOfDay(prefs.reminderTime)}
          checked={prefs.dailyReminder}
          onCheckedChange={(dailyReminder) => change({ dailyReminder })}
        />
        <BiometricRow />
      </RowGroup>
    </>
  );
}
