import { Switch as NativeSwitch, Host } from "@expo/ui";
import type { ReactNode } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import type { IconName } from "./icons";
import { Text } from "./text";

/** White card that groups rows (Figma Profile and Reports settings). Figma has no dividers between rows. */
export function RowGroup({ children }: { children: ReactNode }) {
  const { colors, radius } = useTheme();
  return <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }]}>{children}</View>;
}

/** Small uppercase heading above a RowGroup ("ACCOUNT", "SETTINGS"). */
export function SectionLabel({ children }: { children: string }) {
  return (
    <Text variant="label" color="textMuted" accessibilityRole="header" style={styles.uppercase}>
      {children}
    </Text>
  );
}

type RowBaseProps = {
  icon?: IconName;
  label: string;
  value?: string;
  tone?: "default" | "danger";
};

function RowContent({ icon, label, value, tone = "default", trailing }: RowBaseProps & { trailing?: ReactNode }) {
  const { colors, spacing } = useTheme();
  const color = tone === "danger" ? colors.danger : colors.text;
  return (
    <>
      {icon ? <Icon name={icon} color={tone === "danger" ? colors.danger : colors.primaryText} size={22} /> : null}
      <Text variant="body" style={[styles.label, { color }]}>
        {label}
      </Text>
      {value ? (
        <Text variant="body" color="textMuted" style={{ marginLeft: spacing.sm }}>
          {value}
        </Text>
      ) : null}
      {trailing}
    </>
  );
}

/**
 * Figma List Row: icon, label, optional value and a chevron. Opens another screen or sheet.
 * Without onPress it is a read-only row with no chevron, so it never looks tappable when it is not.
 * `appearance="settings"` is the Figma Settings Row (56 high, no chevron) used in Quick settings.
 */
export function ListRow({ onPress, appearance = "list", ...props }: RowBaseProps & { onPress?: () => void; appearance?: "list" | "settings" }) {
  const { colors, spacing } = useTheme();
  if (!onPress) {
    return (
      <View
        accessible
        accessibilityLabel={props.value ? `${props.label}, ${props.value}` : props.label}
        style={[styles.row, { gap: spacing.md, paddingLeft: spacing.lg, paddingRight: spacing.lg, minHeight: 52 }]}
      >
        <RowContent {...props} />
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.value ? `${props.label}, ${props.value}` : props.label}
      onPress={onPress}
      android_ripple={{ color: colors.border }}
      style={({ pressed }) => [
        styles.row,
        appearance === "settings"
          ? { gap: spacing.md, paddingHorizontal: spacing.lg, minHeight: 56 }
          : { gap: spacing.md, paddingLeft: spacing.lg, paddingRight: spacing.md, minHeight: 52 },
        pressed && Platform.OS === "ios" && { backgroundColor: colors.surfaceSubtle },
      ]}
    >
      <RowContent {...props} trailing={appearance === "settings" ? null : <Icon name="chevronRight" color={colors.textMuted} size={20} />} />
    </Pressable>
  );
}

/**
 * Figma Settings Row with a switch. The whole row is the control: it is one
 * accessible switch with the visible label, and tapping anywhere toggles it.
 * The native switch inside is only the visual.
 */
export function ToggleRow({ checked: on, onCheckedChange: onValueChange, disabled, ...props }: Omit<RowBaseProps, "tone"> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  const { colors, spacing, dark } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={props.value ? `${props.label}, ${props.value}` : props.label}
      accessibilityState={{ checked: on, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!on)}
      style={[styles.row, { gap: spacing.md, paddingHorizontal: spacing.lg, minHeight: 56 }]}
    >
      <RowContent
        {...props}
        trailing={
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
            <Host matchContents seedColor={colors.primary} colorScheme={dark ? "dark" : "light"}>
              <NativeSwitch value={on} onValueChange={onValueChange} disabled={disabled} />
            </Host>
          </View>
        }
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: { borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 12 },
  uppercase: { textTransform: "uppercase" },
  label: { flex: 1 },
});
