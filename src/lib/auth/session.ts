/**
 * Token storage (MASVS-STORAGE / MASVS-AUTH).
 * - The access token lives only in memory and is lost when the process dies.
 * - The rotating refresh token lives only in the iOS Keychain / Android Keystore
 *   via expo-secure-store, readable only while the device is unlocked and never
 *   migrated to another device. It never enters Redux, logs, or persisted state.
 */
import * as SecureStore from "expo-secure-store";
import Storage from "expo-sqlite/kv-store";

const REFRESH_TOKEN_KEY = "pocketwise.refreshToken";
const INSTALL_MARKER_KEY = "pocketwise.installed";

const secureOptions: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY, secureOptions);
}

export function setRefreshToken(token: string): Promise<void> {
  return SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token, secureOptions);
}

export async function saveTokens(tokens: { accessToken: string; refreshToken: string }): Promise<void> {
  setAccessToken(tokens.accessToken);
  await setRefreshToken(tokens.refreshToken);
}

export async function clearTokens(): Promise<void> {
  setAccessToken(null);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY, secureOptions);
}

/**
 * iOS Keychain items survive an uninstall, so a reinstalled app could silently
 * resume an old session. App storage does not survive, so a missing marker
 * means this is a fresh install: drop any leftover refresh token.
 */
export async function clearStaleSessionAfterReinstall(): Promise<void> {
  if ((await Storage.getItem(INSTALL_MARKER_KEY)) !== null) return;
  await clearTokens();
  await Storage.setItem(INSTALL_MARKER_KEY, "1");
}
