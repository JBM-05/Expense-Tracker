import type { ComponentProps } from "react";
import type { SymbolView } from "expo-symbols";

export type SymbolName = Extract<ComponentProps<typeof SymbolView>["name"], { ios?: unknown }>;

/**
 * The Figma icon set (Lucide-style, "Icon/*") mapped to platform symbols:
 * SF Symbols on iOS and Material Symbols on Android, as docs/architecture.md § 3
 * decides, so icons match each platform's conventions and scale with the system.
 */
export const icons = {
  home: { ios: "house", android: "home" },
  list: { ios: "list.bullet", android: "list" },
  pieChart: { ios: "chart.pie", android: "pie_chart" },
  user: { ios: "person", android: "person" },
  plus: { ios: "plus", android: "add" },
  camera: { ios: "camera", android: "photo_camera" },
  photo: { ios: "photo.on.rectangle", android: "photo_library" },
  bell: { ios: "bell", android: "notifications" },
  wifiOff: { ios: "wifi.slash", android: "wifi_off" },
  alertTriangle: { ios: "exclamationmark.triangle", android: "warning" },
  alertCircle: { ios: "exclamationmark.circle", android: "error" },
  checkCircle: { ios: "checkmark.circle", android: "check_circle" },
  circle: { ios: "circle", android: "radio_button_unchecked" },
  check: { ios: "checkmark", android: "check" },
  utensils: { ios: "fork.knife", android: "restaurant" },
  bus: { ios: "bus", android: "directions_bus" },
  book: { ios: "book", android: "menu_book" },
  ticket: { ios: "ticket", android: "confirmation_number" },
  bills: { ios: "bolt", android: "bolt" },
  other: { ios: "square.grid.2x2", android: "category" },
  receipt: { ios: "doc.text", android: "receipt_long" },
  trash: { ios: "trash", android: "delete" },
  chevronRight: { ios: "chevron.right", android: "chevron_right" },
  chevronLeft: { ios: "chevron.left", android: "chevron_left" },
  search: { ios: "magnifyingglass", android: "search" },
  // Matches BIOMETRIC_UNLOCK_LABEL: Face ID on iOS, fingerprint on Android.
  biometric: { ios: "faceid", android: "fingerprint" },
  calendar: { ios: "calendar", android: "calendar_today" },
  logOut: { ios: "rectangle.portrait.and.arrow.right", android: "logout" },
  wallet: { ios: "wallet.pass", android: "account_balance_wallet" },
  x: { ios: "xmark", android: "close" },
  pencil: { ios: "pencil", android: "edit" },
  chevronDown: { ios: "chevron.down", android: "expand_more" },
  xCircle: { ios: "xmark.circle.fill", android: "cancel" },
  sliders: { ios: "slider.horizontal.3", android: "tune" },
  lock: { ios: "lock", android: "lock" },
  download: { ios: "square.and.arrow.up", android: "download" },
  shield: { ios: "hand.raised", android: "shield" },
  money: { ios: "banknote", android: "payments" },
  wrench: { ios: "wrench.and.screwdriver", android: "build" },
} as const satisfies Record<string, SymbolName>;

export type IconName = keyof typeof icons;
