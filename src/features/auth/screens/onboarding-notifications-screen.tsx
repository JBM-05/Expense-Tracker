import { Stack } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { StepIndicator } from "@/components/ui/progress";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { describeRequestError } from "@/lib/api/errors";
import { requestNotificationPermission } from "@/lib/notifications";
import { useAppDispatch } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

import { useUpdateMeMutation } from "../api";
import { IconLine } from "../components/icon-line";
import { onboardingFinished } from "../model/auth-slice";

const SYSTEM_NAME = Platform.OS === "ios" ? "iOS" : "Android";

/**
 * Figma A8 Enable notifications (onboarding step 3 of 3). "Turn on notifications"
 * shows the system permission prompt; budget alerts are saved as on only if the
 * user allows it. Saying no still finishes onboarding. Scheduling the local
 * notifications arrives in Sprint 4.
 */
export function OnboardingNotificationsScreen() {
  const dispatch = useAppDispatch();
  const { colors, radius, spacing } = useTheme();
  const [updateMe] = useUpdateMeMutation();
  const [saving, setSaving] = useState<"on" | "off" | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  const save = async (enable: boolean) => {
    setSaving(enable ? "on" : "off");
    setRequestError(null);
    const allowed = enable && (await requestNotificationPermission()) === "granted";
    // The daily reminder is optional: it stays off until the user turns it on in Settings.
    const result = await updateMe({ notifications: { budgetAlerts: allowed, dailyReminder: false } });
    setSaving(null);
    if ("error" in result) {
      setRequestError(describeRequestError(result.error));
      return;
    }
    dispatch(onboardingFinished());
  };

  return (
    <Screen edges={["bottom", "left", "right"]} contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Skip notifications"
              disabled={saving !== null}
              onPress={() => save(false)}
              hitSlop={12}
              style={styles.headerButton}
            >
              <Text color="primaryText">Skip</Text>
            </Pressable>
          ),
        }}
      />
      <StepIndicator step={3} total={3} />
      <View style={[styles.halo, { backgroundColor: colors.primarySubtle }]}>
        <Icon name="bell" color={colors.primaryText} size={34} />
      </View>
      <Text variant="title" accessibilityRole="header">
        Get a heads-up before you overspend
      </Text>
      <Text color="textMuted">We only send two kinds of notification. You can turn each off in Settings.</Text>
      {requestError ? <Banner tone="danger" title="Couldn’t save your choice" message={requestError} /> : null}

      <View
        accessible
        accessibilityLabel="Example notification: 80% of your budget used. 240 LYD left for the next 9 days."
        style={[
          styles.preview,
          { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, gap: spacing.md },
        ]}
      >
        <View style={[styles.appIcon, { backgroundColor: colors.primary }]}>
          <Icon name="wallet" color={colors.onPrimary} size={20} />
        </View>
        <View style={styles.previewText}>
          <Text variant="label" color="textMuted">
            POCKETWISE · NOW
          </Text>
          <Text variant="bodyStrong">80% of your budget used</Text>
          <Text variant="footnote" color="textMuted">
            240 LYD left for the next 9 days.
          </Text>
        </View>
      </View>

      <IconLine icon="bell" appearance="plain">
        Budget alerts at 80% and 100%
      </IconLine>
      <IconLine icon="calendar" appearance="plain">
        Optional daily reminder at 8:00 PM
      </IconLine>

      <View style={styles.spacer} />
      <Text variant="footnote" color="textMuted" style={styles.center}>
        {`Next, ${SYSTEM_NAME} will ask for permission. If you say no, the app still works – you just won’t get alerts.`}
      </Text>
      <Button title="Turn on notifications" onPress={() => save(true)} loading={saving === "on"} disabled={saving === "off"} />
      <Button title="Not now" variant="ghost" onPress={() => save(false)} loading={saving === "off"} disabled={saving === "on"} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerButton: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  halo: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  preview: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.08)",
  },
  appIcon: { width: 36, height: 36, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  previewText: { flex: 1, gap: 2 },
  center: { textAlign: "center" },
  spacer: { flexGrow: 1 },
});
