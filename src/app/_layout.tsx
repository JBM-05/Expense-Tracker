import { SQLiteProvider } from "expo-sqlite";
import { DarkTheme, DefaultTheme, SplashScreen, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Provider as ReduxProvider } from "react-redux";

import { SnackbarProvider } from "@/components/ui/snackbar";
import { selectAuthStatus } from "@/features/auth/model/auth-slice";
import { restoreSession } from "@/features/auth/model/restore-session";
import { DATABASE_NAME, migrateDbIfNeeded } from "@/lib/db/database";
import { setupAppListeners } from "@/store/app-lifecycle";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { store } from "@/store/store";
import { useTheme } from "@/theme/use-theme";

// Keep the splash screen up until the stored session has been checked.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.fill}>
      <ReduxProvider store={store}>
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
          <RootNavigator />
        </SQLiteProvider>
      </ReduxProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);
  const { dark, colors } = useTheme();

  useEffect(() => setupAppListeners(dispatch), [dispatch]);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  useEffect(() => {
    if (status !== "restoring") SplashScreen.hide();
  }, [status]);

  const base = dark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: { ...base.colors, primary: colors.primary, background: colors.background, card: colors.surface, text: colors.text, border: colors.border },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={dark ? "light" : "dark"} />
      <SnackbarProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={status === "signedIn"}>
            <Stack.Screen name="(app)" />
          </Stack.Protected>
          <Stack.Protected guard={status !== "signedIn"}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
