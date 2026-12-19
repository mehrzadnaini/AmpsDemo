import { focusManager, onlineManager } from "@tanstack/react-query";
import { addNetworkStateListener, getNetworkStateAsync, type NetworkState } from "expo-network";
import { AppState } from "react-native";

function isOnline(state: NetworkState): boolean {
  // isInternetReachable is undefined while unknown; only treat an explicit false as offline.
  return state.isConnected === true && state.isInternetReachable !== false;
}

/**
 * React Native has no browser focus or online events, so TanStack Query can't see them by itself.
 * This feeds it the app's foreground state (refetch stale data on return) and the network state
 * (pause queries and mutations while offline, resume when back). Returns a function that disconnects both.
 */
export function connectQueryToDevice(): () => void {
  onlineManager.setEventListener((setOnline) => {
    void getNetworkStateAsync().then((state) => setOnline(isOnline(state)));
    const subscription = addNetworkStateListener((state) => setOnline(isOnline(state)));
    return () => subscription.remove();
  });

  const appState = AppState.addEventListener("change", (status) => {
    focusManager.setFocused(status === "active");
  });

  return () => {
    appState.remove();
    onlineManager.setEventListener(() => undefined);
  };
}
