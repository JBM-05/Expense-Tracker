import { Stack, useRouter } from "expo-router";
import { ActionSheetIOS, ActivityIndicator, Alert, Linking, Platform, StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { IconBadge } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { ListRow, RowGroup, SectionLabel } from "@/components/ui/rows";
import { Screen } from "@/components/ui/screen";
import { useSnackbar } from "@/components/ui/snackbar";
import { Text } from "@/components/ui/text";
import type { Expense } from "@/contracts/expense";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { describeRequestError } from "@/lib/api/errors";
import { formatDayAndTime, monthKeyOf } from "@/lib/date";
import { getScenario } from "@/lib/dev/scenario";
import { deviceTimeZone } from "@/lib/locale";
import { formatAmount } from "@/lib/money";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

import { useAttachReceiptMutation, useGetExpenseQuery, useRemoveReceiptMutation } from "../api";
import { HeaderTextButton } from "../components/header-text-button";
import { useDeleteExpenseWithUndo } from "../hooks/use-delete-expense";
import { CATEGORY_META } from "../model/categories";

/**
 * Figma C5: confirm before deleting. iOS uses an action sheet, Android a dialog,
 * as each platform's guidelines recommend for destructive confirmations.
 */
export function confirmDelete(name: string, amount: string, onConfirm: () => void) {
  const title = "Delete this expense?";
  const message = `${name} – ${amount} will be removed. You can undo for 5 seconds.`;
  if (Platform.OS === "ios") {
    ActionSheetIOS.showActionSheetWithOptions(
      { title, message, options: ["Delete expense", "Cancel"], destructiveButtonIndex: 0, cancelButtonIndex: 1 },
      (index) => {
        if (index === 0) onConfirm();
      },
    );
  } else {
    Alert.alert(title, message, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: onConfirm },
    ]);
  }
}

/** Figma C4 Expense detail: amount, category, date, receipt, Edit and Delete. */
export function ExpenseDetailScreen({ id }: { id: string }) {
  const { colors } = useTheme();
  const { data, error, refetch, isLoading } = useGetExpenseQuery(id);

  if (data) return <ExpenseDetail expense={data} />;
  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} accessibilityLabel="Loading expense" />
      </View>
    );
  }
  return (
    <Screen>
      <EmptyState
        icon="alertCircle"
        title="Couldn't load this expense"
        message={describeRequestError(error)}
        action={<Button title="Try again" variant="secondary" onPress={refetch} />}
      />
    </Screen>
  );
}

function ExpenseDetail({ expense }: { expense: Expense }) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const { categoryColors, colors, radius, spacing } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const deleteWithUndo = useDeleteExpenseWithUndo();
  const [attachReceipt, attaching] = useAttachReceiptMutation();
  const [removeReceipt, removing] = useRemoveReceiptMutation();

  const timeZone = user?.timeZone ?? deviceTimeZone();
  const currency = user?.currency ?? "LYD";
  const meta = CATEGORY_META[expense.category];
  const name = expense.note?.trim() || meta.label;
  const edit = () => router.push({ pathname: "/expense/edit/[id]", params: { id: expense.id } });

  const remove = () =>
    confirmDelete(name, formatAmount(expense.amountMinor, currency), () => {
      router.back();
      deleteWithUndo(expense, monthKeyOf(expense.occurredAt, timeZone));
    });

  const takePhoto = async () => {
    // The camera arrives in Sprint 4; the dev scenario decides what the picker returns.
    if (getScenario().receipt === "denied") {
      Alert.alert("Camera access is off", "To add a receipt photo, allow camera access for PocketWise in Settings.", [
        { text: "Not now", style: "cancel" },
        { text: "Open Settings", onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    const result = await attachReceipt({ id: expense.id });
    snackbar.show({ message: "error" in result ? "Couldn't save the receipt. Try again." : "Receipt saved", tone: "error" in result ? "info" : "success" });
  };

  const dropReceipt = async () => {
    const result = await removeReceipt({ id: expense.id });
    snackbar.show({ message: "error" in result ? "Couldn't remove the receipt. Try again." : "Receipt removed", tone: "error" in result ? "info" : "success" });
  };

  return (
    <Screen edges={["bottom", "left", "right"]} contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}>
      <Stack.Screen
        options={{
          headerRight: () =>
            Platform.OS === "ios" ? (
              <HeaderTextButton label="Edit" onPress={edit} />
            ) : (
              <IconButton icon="pencil" accessibilityLabel="Edit expense" onPress={edit} color={colors.primaryText} />
            ),
        }}
      />

      <View accessible accessibilityLabel={`${name}, ${formatAmount(expense.amountMinor, currency)}, ${meta.label}`} style={[styles.hero, { gap: spacing.sm, paddingVertical: spacing.md }]}>
        <IconBadge icon={meta.icon} color={categoryColors[expense.category]} size={56} />
        <Text variant="amount" style={styles.centerText}>
          {formatAmount(expense.amountMinor, currency, { sign: "expense" })}
        </Text>
        <Text variant="body" color="textMuted" style={styles.centerText}>
          {name}
        </Text>
      </View>

      <RowGroup>
        <ListRow icon={meta.icon} label="Category" value={meta.label} />
        <ListRow icon="calendar" label="Date" value={formatDayAndTime(expense.occurredAt, new Date(), timeZone)} />
      </RowGroup>

      <SectionLabel>Receipt</SectionLabel>
      {expense.receiptId ? (
        <View style={{ gap: spacing.md }}>
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel="Receipt photo"
            style={[styles.thumbnail, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border, borderRadius: radius.lg }]}
          >
            <Icon name="receipt" color={colors.textMuted} size={40} />
          </View>
          <View style={[styles.buttons, { gap: spacing.md }]}>
            <Button title="Retake" icon="camera" variant="secondary" style={styles.fill} loading={attaching.isLoading} onPress={takePhoto} />
            <Button title="Remove" icon="trash" variant="destructive" style={styles.fill} loading={removing.isLoading} onPress={dropReceipt} />
          </View>
        </View>
      ) : (
        <Button title="Add receipt photo" icon="camera" variant="secondary" loading={attaching.isLoading} onPress={takePhoto} />
      )}

      <View style={styles.spacer} />
      <Button title="Delete expense" icon="trash" variant="destructive" onPress={remove} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  hero: { alignItems: "center" },
  centerText: { textAlign: "center" },
  thumbnail: { height: 160, alignItems: "center", justifyContent: "center", borderWidth: StyleSheet.hairlineWidth },
  buttons: { flexDirection: "row" },
  fill: { flex: 1 },
  spacer: { flexGrow: 1 },
});
