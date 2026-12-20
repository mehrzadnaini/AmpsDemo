import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";

import { BaseStatusBar } from "@amps-ui";
import { connectQueryToDevice, queryClient } from "@config";
import {
  configureAppearance,
  configureAuth,
  configureIssues,
  configureStations,
  createAsyncAppearanceStorage,
  createHttpAuthApi,
  createHttpIssuesApi,
  createMockStationsApi,
  createSecureSessionStorage,
  OfflineBanner,
} from "@features";
import { RootNavigator, useNavigationTheme } from "@navigation";

// Keep the native splash visible until the saved session has been checked, so the
// sign-in screen never flashes for a user who is already signed in.
SplashScreen.preventAutoHideAsync();

const authStore = configureAuth({
  api: createHttpAuthApi(),
  storage: createSecureSessionStorage(),
});
// Cached server data belongs to the signed-in user; the next user must never see it.
authStore.subscribe(() => {
  if (authStore.getState().status === "signedOut") queryClient.clear();
});
connectQueryToDevice();
configureAppearance({ storage: createAsyncAppearanceStorage() });
configureIssues({ api: createHttpIssuesApi() });
configureStations({ api: createMockStationsApi() });

export default function RootLayout() {
  const navigationTheme = useNavigationTheme();

  return (
    <GestureHandlerRootView style={styles.root}>
      <KeyboardProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider value={navigationTheme}>
            <RootNavigator />
            <OfflineBanner />
            <BaseStatusBar />
          </ThemeProvider>
        </QueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
