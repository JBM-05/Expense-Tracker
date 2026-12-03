/**
 * React Native replacement for RTK Query's browser-only focus/online listeners.
 * AppState drives refetch-on-focus; expo-network drives refetch-on-reconnect.
 * Both also emit app-level actions that the outbox replay listens for.
 *
 * expo-network on iOS reports isInternetReachable equal to isConnected, so a
 * failed request remains the only reliable "offline" signal for the outbox.
 */
import { setupListeners } from "@reduxjs/toolkit/query";
import * as Network from "expo-network";
import { AppState } from "react-native";

import { appForegrounded, connectivityChanged } from "./lifecycle-actions";
import type { AppDispatch } from "./store";

export function setupAppListeners(appDispatch: AppDispatch): () => void {
  return setupListeners(appDispatch, (dispatch, { onFocus, onFocusLost, onOnline, onOffline }) => {
    let lastAppState = AppState.currentState;
    const appStateSubscription = AppState.addEventListener("change", (next) => {
      if (next === "active" && lastAppState !== "active") {
        dispatch(onFocus());
        dispatch(appForegrounded());
      } else if (next !== "active" && lastAppState === "active") {
        dispatch(onFocusLost());
      }
      lastAppState = next;
    });

    let online: boolean | undefined;
    const report = ({ isConnected, isInternetReachable }: Network.NetworkState) => {
      const nowOnline = isConnected === true && isInternetReachable !== false;
      if (nowOnline === online) return;
      online = nowOnline;
      dispatch(nowOnline ? onOnline() : onOffline());
      dispatch(connectivityChanged(nowOnline));
    };
    const networkSubscription = Network.addNetworkStateListener(report);
    Network.getNetworkStateAsync().then(report, () => undefined);

    return () => {
      appStateSubscription.remove();
      networkSubscription.remove();
    };
  });
}
