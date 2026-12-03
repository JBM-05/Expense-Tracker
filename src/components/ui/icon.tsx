import { SymbolView } from "expo-symbols";
import type { ComponentProps } from "react";
import { Platform, useWindowDimensions, type ColorValue } from "react-native";

type SymbolName = Extract<ComponentProps<typeof SymbolView>["name"], { ios?: unknown }>;

type IconProps = {
  /** SF Symbol on iOS, Material Symbol on Android. */
  name: SymbolName;
  color: ColorValue;
  size?: number;
};

/** Decorative platform icon. Give the surrounding control the accessible label. */
export function Icon({ name, color, size = 24 }: IconProps) {
  const { fontScale } = useWindowDimensions();
  // On Android, expo-symbols draws the icon as a font glyph inside a size×size box, so the
  // glyph grows with the system font size and gets clipped. Cancel that out so the icon keeps
  // its size, as SF Symbols do on iOS.
  const glyphSize = Platform.OS === "android" ? size / fontScale : size;
  return (
    <SymbolView
      name={name}
      tintColor={color}
      size={glyphSize}
      style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
