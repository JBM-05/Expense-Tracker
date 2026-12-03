import { getCalendars } from "expo-localization";

/** The device's IANA time zone, used until the user's profile (which stores one) is loaded. */
export function deviceTimeZone(): string {
  return getCalendars()[0]?.timeZone ?? "UTC";
}
