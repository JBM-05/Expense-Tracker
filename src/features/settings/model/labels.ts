import { Platform } from "react-native";

/** Matches the sign-in button: Face ID on iPhone, fingerprint on Android. */
export const BIOMETRIC_UNLOCK_LABEL = Platform.OS === "ios" ? "Face ID unlock" : "Fingerprint unlock";

/** "8:00 PM" for "20:00". */
export function formatTimeOfDay(time: string): string {
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 === 0 ? 12 : hour % 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}
