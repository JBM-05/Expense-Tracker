import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { AccessibilityInfo, ActivityIndicator, Alert, Modal, StyleSheet, View } from "react-native";

import { Card } from "@/components/ui/card";
import { ListRow, RowGroup, SectionLabel } from "@/components/ui/rows";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { useDeleteAccountMutation } from "@/features/auth/api";
import { selectCurrentUser, signedOut } from "@/features/auth/model/auth-slice";
import { describeRequestError } from "@/lib/api/errors";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

import { BiometricRow } from "../components/biometric-row";
import { BudgetRow } from "../components/budget-row";
import { initialsOf } from "../model/profile";

/** Public page; set per environment. Until the site exists the row says so instead of opening nothing. */
const PRIVACY_POLICY_URL = process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL;

/** Placeholder for rows whose screens are not designed yet, so a tap is never a dead end. */
function comingSoon(title: string, message: string) {
  Alert.alert(title, message);
}

/** Figma E1 Profile, with E3 account deletion (required in-app by Apple and Google). */
export function ProfileScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { colors, spacing } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const [deleteAccount, deletion] = useDeleteAccountMutation();

  const openPrivacyPolicy = () => {
    if (!PRIVACY_POLICY_URL) {
      comingSoon("Privacy policy", "The privacy policy will be linked here before release.");
      return;
    }
    WebBrowser.openBrowserAsync(PRIVACY_POLICY_URL).catch(() => Alert.alert("Couldn’t open the privacy policy", "Check your connection and try again."));
  };

  const confirmDeleteAccount = () =>
    Alert.alert(
      "Delete your account?",
      "All your expenses, receipts and settings will be permanently deleted from our servers within 30 days. This can’t be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete account",
          style: "destructive",
          onPress: async () => {
            if (deletion.isLoading) return;
            AccessibilityInfo.announceForAccessibility("Deleting your account");
            const result = await deleteAccount();
            if ("error" in result) {
              Alert.alert("Couldn’t delete your account", describeRequestError(result.error));
              return;
            }
            dispatch(signedOut());
          },
        },
      ],
      { cancelable: true },
    );

  return (
    <Screen edges={["top", "left", "right"]} contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}>
      <Text variant="title" accessibilityRole="header">
        Profile
      </Text>

      {user ? (
        <Card style={[styles.account, { padding: spacing.lg, gap: 14 }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <Text variant="headline" style={{ color: colors.onPrimary }}>
              {initialsOf(user.name)}
            </Text>
          </View>
          <View style={styles.fill}>
            <Text variant="headline">{user.name}</Text>
            <Text variant="footnote" color="textMuted">
              {user.email}
            </Text>
          </View>
        </Card>
      ) : (
        <Card style={[styles.account, styles.loading, { padding: spacing.lg }]}>
          <ActivityIndicator accessibilityLabel="Loading your profile" color={colors.primary} />
        </Card>
      )}

      <SectionLabel>Account</SectionLabel>
      <RowGroup>
        <ListRow icon="user" label="Edit profile" onPress={() => comingSoon("Edit profile", "Changing your name arrives in a later update.")} />
        <ListRow icon="lock" label="Change password" onPress={() => comingSoon("Change password", "Changing your password arrives in a later update. You can reset it from the sign-in screen.")} />
        <BiometricRow />
      </RowGroup>

      <SectionLabel>Budget & data</SectionLabel>
      <RowGroup>
        <BudgetRow />
        <ListRow icon="receipt" label="Export expenses (CSV)" onPress={() => comingSoon("Export expenses", "CSV export arrives in a later update.")} />
        <ListRow icon="shield" label="Privacy policy" onPress={openPrivacyPolicy} />
      </RowGroup>

      {__DEV__ ? (
        <RowGroup>
          <ListRow icon="wrench" label="Developer: scenarios & theme" onPress={() => router.push("/dev")} />
        </RowGroup>
      ) : null}

      <RowGroup>
        <ListRow icon="logOut" label="Log out" onPress={() => dispatch(signedOut())} />
        <ListRow icon="trash" label="Delete account" tone="danger" onPress={confirmDeleteAccount} />
      </RowGroup>

      {/* E3: while the account is being deleted nothing else can be tapped, and the wait is visible and announced. */}
      <Modal transparent visible={deletion.isLoading} animationType="fade" statusBarTranslucent onRequestClose={() => {}}>
        <View style={[styles.overlay, { backgroundColor: colors.scrim }]}>
          <Card style={[styles.progress, { padding: spacing.xl, gap: spacing.md }]}>
            <ActivityIndicator color={colors.primary} />
            <Text variant="headline" accessibilityRole="alert">
              Deleting your account…
            </Text>
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  account: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  fill: { flex: 1, gap: 2 },
  loading: { minHeight: 90, justifyContent: "center" },
  overlay: { flex: 1, alignItems: "center", justifyContent: "center" },
  progress: { flexDirection: "row", alignItems: "center" },
});
