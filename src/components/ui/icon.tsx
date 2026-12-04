import { SymbolView } from "expo-symbols";
import { Platform, useWindowDimensions, type ColorValue } from "react-native";

import { icons, type IconName, type SymbolName } from "./icons";

type IconProps = {
  /** A name from the Figma icon set (see icons.ts), or a raw SF/Material symbol pair. */
  name: IconName | SymbolName;
  color: ColorValue;
  size?: number;
};

/** Decorative platform icon. Give the surrounding control the accessible label. */
export function Icon({ name, color, size = 24 }: IconProps) {
  const { fontScale } = useWindowDimensions();
  const symbol = typeof name === "string" ? icons[name] : name;
  // On Android, expo-symbols draws the icon as a font glyph inside a size×size box, so the
  // glyph grows with the system font size and gets clipped. Cancel that out so the icon keeps
  // its size, as SF Symbols do on iOS.
  const glyphSize = Platform.OS === "android" ? size / fontScale : size;
  return (
    <SymbolView
      name={symbol}
      tintColor={color}
      size={glyphSize}
      style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
