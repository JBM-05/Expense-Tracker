import { useSnackbar } from "@/components/ui/snackbar";
import type { Expense } from "@/contracts/expense";
import { useAppDispatch, useAppStore } from "@/store/hooks";

import { expensesApi, useDeleteExpenseMutation } from "../api";

/**
 * Delete with Undo (Figma C5: "You can undo for 5 seconds"). The expense leaves
 * every cached list of its month at once; the DELETE is only sent when the
 * snackbar closes without Undo, so Undo never needs a second request.
 * If the request fails, the expense comes back and the user is told.
 */
export function useDeleteExpenseWithUndo() {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const snackbar = useSnackbar();
  const [deleteExpense] = useDeleteExpenseMutation();

  return (expense: Expense, month: string) => {
    const cachedArgs = expensesApi.util.selectCachedArgsForQuery(store.getState(), "getExpenses").filter((args) => args.month === month);
    const patches = cachedArgs.map((args) =>
      dispatch(
        expensesApi.util.updateQueryData("getExpenses", args, (draft) => {
          draft.items = draft.items.filter((item) => item.id !== expense.id);
        }),
      ),
    );
    const restore = () => patches.forEach((patch) => patch.undo());

    snackbar.show({
      message: "Expense deleted",
      tone: "info",
      actionLabel: "Undo",
      onAction: restore,
      onDismiss: () => {
        deleteExpense({ id: expense.id, month })
          .unwrap()
          .catch(() => {
            restore();
            snackbar.show({ message: "Couldn’t delete the expense. Check your connection and try again.", tone: "info" });
          });
      },
    });
  };
}
