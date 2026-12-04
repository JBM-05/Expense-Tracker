import { StyleSheet, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icons";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme/use-theme";

type IconLineProps = {
  icon: IconName;
  children: string;
  /** "halo": icon in a 40 pt tinted circle (A1 benefits). "plain": bare 22 pt icon (A8 list). */
  appearance?: "halo" | "plain";
};

/** An icon followed by one line of text. The icon is decorative; the text carries the meaning. */
export function IconLine({ icon, children, appearance = "halo" }: IconLineProps) {
  const { colors, spacing } = useTheme();
  return (
    <View style={[styles.row, { gap: appearance === "halo" ? 14 : spacing.md }]}>
      {appearance === "halo" ? (
        <View style={[styles.halo, { backgroundColor: colors.primarySubtle }]}>
          <Icon name={icon} color={colors.primaryText} size={20} />
        </View>
      ) : (
        <Icon name={icon} color={colors.primaryText} size={22} />
      )}
      <Text variant={appearance === "halo" ? "bodyStrong" : "body"} style={styles.text}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  halo: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  text: { flex: 1 },
});
