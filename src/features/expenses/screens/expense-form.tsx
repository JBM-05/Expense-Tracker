import { randomUUID } from "expo-crypto";
import { Stack, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, View, type TextInput } from "react-native";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Screen } from "@/components/ui/screen";
import { useSnackbar } from "@/components/ui/snackbar";
import { Text } from "@/components/ui/text";
import { TextField } from "@/components/ui/text-field";
import { NOTE_MAX_LENGTH, type Expense } from "@/contracts/expense";
import { selectCurrentUser } from "@/features/auth/model/auth-slice";
import { describeRequestError } from "@/lib/api/errors";
import { monthKeyOf } from "@/lib/date";
import { getScenario } from "@/lib/dev/scenario";
import { deviceTimeZone } from "@/lib/locale";
import { amountToInputText, displayDigits, formatAmount, parseAmountInput } from "@/lib/money";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/use-theme";

import { useAttachReceiptMutation, useCreateExpenseMutation, useDeleteExpenseMutation, useRemoveReceiptMutation, useUpdateExpenseMutation } from "../api";
import { AmountField } from "../components/amount-field";
import { CategoryPicker } from "../components/category-picker";
import { DateField } from "../components/date-field";
import { ReceiptTile, type ReceiptState } from "../components/receipt-tile";
import type { Category } from "../model/categories";

type ExpenseFormProps = { mode: "create" } | { mode: "edit"; expense: Expense };

type FormValues = { amountText: string; category: Category; note: string; occurredAt: Date; receipt: ReceiptState };

/**
 * Figma B2–B4: amount first (number pad opens at once), category chips with Food
 * preselected, optional note, date and receipt photo. Also the edit form (C4 → Edit).
 */
export function ExpenseForm(props: ExpenseFormProps) {
  const router = useRouter();
  const snackbar = useSnackbar();
  const { spacing } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const currency = user?.currency ?? "LYD";
  const timeZone = user?.timeZone ?? deviceTimeZone();
  const editing = props.mode === "edit" ? props.expense : null;

  const [initial] = useState<FormValues>(() =>
    editing
      ? {
          amountText: amountToInputText(editing.amountMinor, currency),
          category: editing.category,
          note: editing.note ?? "",
          occurredAt: new Date(editing.occurredAt),
          receipt: editing.receiptId ? "attached" : "none",
        }
      : { amountText: "", category: "food", note: "", occurredAt: new Date(), receipt: "none" },
  );
  const [values, setValues] = useState<FormValues>(initial);
  const [amountError, setAmountError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // One id per new expense, so a retried save is not stored twice.
  const [clientId] = useState(() => randomUUID());
  const amountRef = useRef<TextInput>(null);

  const [createExpense] = useCreateExpenseMutation();
  const [updateExpense] = useUpdateExpenseMutation();
  const [deleteExpense] = useDeleteExpenseMutation();
  const [attachReceipt] = useAttachReceiptMutation();
  const [removeReceipt] = useRemoveReceiptMutation();

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => setValues((current) => ({ ...current, [key]: value }));
  const dirty =
    values.amountText !== initial.amountText ||
    values.category !== initial.category ||
    values.note !== initial.note ||
    values.occurredAt.getTime() !== initial.occurredAt.getTime() ||
    values.receipt !== initial.receipt;

  const cancel = () => {
    if (!dirty) {
      router.back();
      return;
    }
    Alert.alert(editing ? "Discard your changes?" : "Discard this expense?", undefined, [
      { text: "Keep editing", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: () => router.back() },
    ]);
  };

  // Mocked until Sprint 4 adds the camera: the dev scenario decides whether access is granted.
  const takePhoto = () => set("receipt", getScenario().receipt === "denied" ? "denied" : "attached");

  const save = async () => {
    if (saving) return;
    const amountMinor = parseAmountInput(values.amountText, currency, displayDigits(currency));
    if (!amountMinor) {
      setAmountError(values.amountText ? `Enter an amount like 18.50, with at most ${displayDigits(currency)} decimals.` : "Enter the amount you spent.");
      amountRef.current?.focus();
      return;
    }
    setAmountError(null);
    setRequestError(null);
    setSaving(true);

    const note = values.note.trim();
    const occurredAt = values.occurredAt.toISOString();
    const updatedAt = new Date().toISOString();
    const month = monthKeyOf(occurredAt, timeZone);

    if (editing) {
      const result = await updateExpense({
        id: editing.id,
        body: { amountMinor, category: values.category, note, occurredAt, updatedAt },
        months: [monthKeyOf(editing.occurredAt, timeZone), month],
      });
      if ("error" in result) {
        setSaving(false);
        setRequestError(describeRequestError(result.error));
        return;
      }
      if (values.receipt !== initial.receipt) {
        if (values.receipt === "attached") await attachReceipt({ id: editing.id });
        else if (initial.receipt === "attached") await removeReceipt({ id: editing.id });
      }
      router.back();
      snackbar.show({ message: "Changes saved" });
      return;
    }

    const result = await createExpense({
      body: { clientId, amountMinor, category: values.category, note: note || undefined, occurredAt, updatedAt },
      month,
    });
    if ("error" in result) {
      setSaving(false);
      setRequestError(describeRequestError(result.error));
      return;
    }
    const id = result.data.id;
    if (values.receipt === "attached") await attachReceipt({ id });
    router.back();
    snackbar.show({
      message: `Expense saved · ${formatAmount(amountMinor, currency, { sign: "expense" })}`,
      actionLabel: "Undo",
      onAction: () => {
        deleteExpense({ id, month });
      },
    });
  };

  return (
    <Screen edges={["bottom", "left", "right"]} contentStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.sm }}>
      <Stack.Screen
        options={{
          title: editing ? "Edit expense" : "New expense",
          // A swipe-down must not throw away what was typed.
          gestureEnabled: !dirty,
          headerLeft: () =>
            Platform.OS === "ios" ? (
              <HeaderTextButton label="Cancel" onPress={cancel} />
            ) : (
              <IconButton icon="x" accessibilityLabel="Cancel" onPress={cancel} />
            ),
          headerRight: () => <HeaderTextButton label="Save" strong onPress={save} disabled={saving} />,
        }}
      />
      {requestError ? <Banner tone="danger" title="Couldn't save the expense" message={requestError} /> : null}
      <AmountField
        ref={amountRef}
        value={values.amountText}
        onChangeText={(text) => {
          set("amountText", text);
          if (amountError) setAmountError(null);
        }}
        currency={currency}
        error={amountError}
        autoFocus={!editing}
      />
      <CategoryPicker value={values.category} onChange={(category) => set("category", category)} />
      <TextField
        label="Note (optional)"
        value={values.note}
        onChangeText={(text) => set("note", text)}
        maxLength={NOTE_MAX_LENGTH}
        placeholder="What was it for?"
        returnKeyType="done"
      />
      <DateField value={values.occurredAt} onChange={(date) => set("occurredAt", date)} timeZone={timeZone} />
      <ReceiptTile
        state={values.receipt}
        onTakePhoto={takePhoto}
        onChooseFromLibrary={() => set("receipt", "attached")}
        onRemove={() => set("receipt", "none")}
      />
      <View style={styles.spacer} />
      <Button title={editing ? "Save changes" : "Save expense"} onPress={save} loading={saving} />
    </Screen>
  );
}

function HeaderTextButton({ label, onPress, strong = false, disabled = false }: { label: string; onPress: () => void; strong?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} hitSlop={12} style={styles.headerButton}>
      <Text variant={strong ? "headline" : "body"} color="primaryText" style={disabled && styles.disabled}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  spacer: { flexGrow: 1 },
  headerButton: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  disabled: { opacity: 0.5 },
});
