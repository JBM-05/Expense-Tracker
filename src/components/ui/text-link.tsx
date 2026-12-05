import { Platform, Pressable } from "react-native";

import { useTheme } from "@/theme/use-theme";

import { Text } from "./text";

type TextLinkProps = {
  title: string;
  onPress: () => void;
  /** Read after the title, e.g. "Opens the Expenses tab". */
  accessibilityHint?: string;
};

/**
 * Figma text link ("See all"): Callout in text/brand with no padding, so it lines
 * up with the content edge. The hit slop brings the touch target to 44 pt / 48 dp.
 */
export function TextLink({ title, onPress, accessibilityHint }: TextLinkProps) {
  const { minTouchTarget } = useTheme();
  // Callout is 20 tall; the slop adds the rest of the touch target above and below.
  const slop = Math.max(0, (minTouchTarget - 20) / 2);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      hitSlop={{ top: slop, bottom: slop, left: 12, right: 12 }}
      style={({ pressed }) => ({ opacity: pressed && Platform.OS === "ios" ? 0.6 : 1 })}
    >
      <Text variant="callout" color="primaryText">
        {title}
      </Text>
    </Pressable>
  );
}
