import { ActivityIndicator, StyleSheet, View } from "react-native";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { describeRequestError } from "@/lib/api/errors";
import { useTheme } from "@/theme/use-theme";

import { useGetExpenseQuery } from "../api";
import { ExpenseForm } from "./expense-form";

/** The expense form filled with an existing expense (Edit on C4). */
export function EditExpenseScreen({ id }: { id: string }) {
  const { colors } = useTheme();
  const { data, error, refetch, isLoading } = useGetExpenseQuery(id);

  if (data) return <ExpenseForm key={data.id} mode="edit" expense={data} />;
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

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
