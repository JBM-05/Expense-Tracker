import { useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Swipeable, { type SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";

import { ExpenseRow, type ExpenseRowProps } from "@/components/ui/expense-row";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme/use-theme";

const ACTION_WIDTH = 88;

/**
 * Expense row with swipe-left-to-delete (Figma C1). The swipe is a shortcut: the
 * same Delete is offered as a screen-reader action and on the detail screen.
 */
export function SwipeableExpenseRow({ onDelete, ...row }: Omit<ExpenseRowProps, "accessibilityActions" | "onAccessibilityAction"> & { onDelete: () => void }) {
  const { colors, dark } = useTheme();
  const swipeable = useRef<SwipeableMethods>(null);
  // Light red text on the dark-mode red would fail contrast, so the label flips to the dark background colour.
  const foreground = dark ? colors.background : "#FFFFFF";

  return (
    <Swipeable
      ref={swipeable}
      friction={2}
      rightThreshold={ACTION_WIDTH / 2}
      overshootRight={false}
      renderRightActions={() => (
        <Pressable
          // Hidden from screen readers: they get the Delete action on the row itself.
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          onPress={() => {
            swipeable.current?.close();
            onDelete();
          }}
          style={[styles.action, { backgroundColor: colors.danger }]}
        >
          <Icon name="trash" color={foreground} size={20} />
          <Text variant="label" style={{ color: foreground }}>
            Delete
          </Text>
        </Pressable>
      )}
    >
      <View>
        <ExpenseRow {...row} accessibilityActions={[{ name: "delete", label: "Delete" }]} onAccessibilityAction={(name) => name === "delete" && onDelete()} />
      </View>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  action: { width: ACTION_WIDTH, alignItems: "center", justifyContent: "center", gap: 4 },
});
