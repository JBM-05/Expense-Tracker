import { Linking, Pressable, StyleSheet, View } from "react-native";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme/use-theme";

/** "none": nothing yet. "attached": a photo is ready to upload. "denied": the camera permission was refused. */
export type ReceiptState = "none" | "attached" | "denied";

type ReceiptTileProps = {
  state: ReceiptState;
  /** Opens the camera. Sprint 4 requests the permission here, only when tapped. */
  onTakePhoto: () => void;
  onChooseFromLibrary: () => void;
  onRemove: () => void;
};

/** Receipt photo area of the expense form: Figma B2 (add), B3 (attached) and B4 (camera denied). */
export function ReceiptTile({ state, onTakePhoto, onChooseFromLibrary, onRemove }: ReceiptTileProps) {
  const { colors, radius, spacing, minTouchTarget } = useTheme();

  if (state === "attached") {
    return (
      <View style={[styles.thumbnailCard, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md, gap: 14 }]}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.paper, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border }]}
        >
          {[44, 44, 26, 44, 44, 26].map((width, index) => (
            <View key={index} style={[styles.line, { width, backgroundColor: colors.borderStrong }]} />
          ))}
        </View>
        <View style={styles.info}>
          <Text variant="bodyStrong">Receipt attached</Text>
          <Text variant="footnote" color="textMuted">
            Photo · 1.2 MB
          </Text>
          <View style={[styles.actions, { gap: spacing.lg }]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Retake receipt photo" onPress={onTakePhoto} style={[styles.action, { minHeight: minTouchTarget }]}>
              <Text variant="callout" color="primaryText">
                Retake
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Remove receipt photo" onPress={onRemove} style={[styles.action, { minHeight: minTouchTarget }]}>
              <Text variant="callout" color="danger">
                Remove
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  if (state === "denied") {
    return (
      <View style={{ gap: spacing.md }}>
        <Banner
          tone="warning"
          title="Camera access is off"
          message="You can still save this expense without a photo, or attach one from your photo library."
        />
        <Button title="Choose from photos" variant="secondary" onPress={onChooseFromLibrary} />
        <Button title="Open Settings" variant="ghost" onPress={() => Linking.openSettings()} />
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add receipt photo"
      accessibilityHint="Optional. Camera access is requested only when you tap here."
      onPress={onTakePhoto}
      style={[styles.add, { backgroundColor: colors.primarySubtle, borderColor: colors.borderStrong, borderRadius: radius.md, gap: spacing.md }]}
    >
      <Icon name="camera" color={colors.primaryText} size={24} />
      <View style={styles.info}>
        <Text variant="bodyStrong" color="primaryText">
          Add receipt photo
        </Text>
        <Text variant="footnote" color="textMuted">
          Optional. Camera access is requested only when you tap here.
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  add: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderStyle: "dashed", paddingHorizontal: 16, paddingVertical: 14 },
  thumbnailCard: { flexDirection: "row", alignItems: "center", borderWidth: 1, padding: 12 },
  paper: { width: 64, height: 84, borderRadius: 6, borderWidth: 1, paddingTop: 12, paddingLeft: 9, gap: 7 },
  line: { height: 3, borderRadius: 2 },
  info: { flex: 1, gap: 4 },
  actions: { flexDirection: "row" },
  action: { justifyContent: "center" },
});
