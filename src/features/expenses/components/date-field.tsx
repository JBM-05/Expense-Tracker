import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { Text } from "@/components/ui/text";
import { formatDayAndTime } from "@/lib/date";
import { useTheme } from "@/theme/use-theme";

type DateFieldProps = {
  value: Date;
  onChange: (date: Date) => void;
  timeZone: string;
};

/**
 * Date and time of the purchase, shown like a text field ("Today, 1:20 PM").
 * iOS opens an inline picker under the field; Android opens the system date
 * dialog, then the time dialog. Future dates are not allowed.
 */
export function DateField({ value, onChange, timeZone }: DateFieldProps) {
  const { colors, radius, spacing, minTouchTarget, dark } = useTheme();
  const [open, setOpen] = useState<null | "date" | "time">(null);
  const label = formatDayAndTime(value, new Date(), timeZone);
  const now = new Date();

  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="callout" color="textMuted" importantForAccessibility="no" accessibilityElementsHidden>
        Date
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Date, ${label}`}
        accessibilityHint="Changes the date and time"
        accessibilityState={{ expanded: Platform.OS === "ios" ? open !== null : undefined }}
        onPress={() => setOpen((current) => (Platform.OS === "ios" && current ? null : "date"))}
        style={[
          styles.field,
          {
            minHeight: Math.max(52, minTouchTarget),
            backgroundColor: colors.surface,
            // Figma border/focus while its picker is open; the extra width comes from the padding.
            borderColor: open ? colors.borderFocus : colors.borderInput,
            borderWidth: open ? 2 : 1,
            borderRadius: radius.md,
            paddingHorizontal: open ? spacing.lg - 1 : spacing.lg,
          },
        ]}
      >
        <Text style={styles.value}>{label}</Text>
      </Pressable>

      {Platform.OS === "ios" && open ? (
        <DateTimePicker
          value={value}
          mode="datetime"
          display="inline"
          maximumDate={now}
          timeZoneName={timeZone}
          accentColor={colors.primary}
          themeVariant={dark ? "dark" : "light"}
          onValueChange={(_event, date) => onChange(date)}
        />
      ) : null}

      {Platform.OS === "android" && open ? (
        <DateTimePicker
          key={open}
          value={value}
          mode={open}
          presentation="dialog"
          maximumDate={open === "date" ? now : undefined}
          accentColor={colors.primary}
          onValueChange={(_event, date) => {
            onChange(date > now ? now : date);
            setOpen(open === "date" ? "time" : null);
          }}
          onDismiss={() => setOpen(null)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: "row", alignItems: "center" },
  value: { flex: 1 },
});
