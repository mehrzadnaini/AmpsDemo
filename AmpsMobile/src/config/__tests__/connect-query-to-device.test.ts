import { focusManager, onlineManager } from "@tanstack/react-query";
import * as Network from "expo-network";
import { AppState } from "react-native";

import { connectQueryToDevice } from "../connect-query-to-device";

jest.mock("expo-network", () => ({
  getNetworkStateAsync: jest.fn(),
  addNetworkStateListener: jest.fn(),
}));

const mockedNetwork = jest.mocked(Network);

function setup(initial: Network.NetworkState = { isConnected: true, isInternetReachable: true }) {
  let emitNetwork: (state: Network.NetworkState) => void = () => undefined;
  const removeNetwork = jest.fn();
  mockedNetwork.getNetworkStateAsync.mockResolvedValue(initial);
  mockedNetwork.addNetworkStateListener.mockImplementation((listener) => {
    emitNetwork = listener;
    return { remove: removeNetwork };
  });

  let emitAppState: (status: string) => void = () => undefined;
  const removeAppState = jest.fn();
  jest.spyOn(AppState, "addEventListener").mockImplementation((_type, listener) => {
    emitAppState = listener as (status: string) => void;
    return { remove: removeAppState } as ReturnType<typeof AppState.addEventListener>;
  });

  const disconnect = connectQueryToDevice();
  return { emitNetwork, emitAppState, disconnect, removeNetwork, removeAppState };
}

const flush = () => new Promise<void>((resolve) => setImmediate(resolve));

afterEach(() => {
  onlineManager.setOnline(true);
  focusManager.setFocused(undefined);
});

describe("connectQueryToDevice", () => {
  it("starts from the current network state", async () => {
    setup({ isConnected: false, isInternetReachable: false });
    await flush();

    expect(onlineManager.isOnline()).toBe(false);
  });

  it("goes offline and back online with the network", async () => {
    const { emitNetwork } = setup();
    await flush();

    emitNetwork({ isConnected: false, isInternetReachable: false });
    expect(onlineManager.isOnline()).toBe(false);

    emitNetwork({ isConnected: true, isInternetReachable: true });
    expect(onlineManager.isOnline()).toBe(true);
  });

  it("treats unknown internet reachability as online", async () => {
    const { emitNetwork } = setup();
    await flush();

    emitNetwork({ isConnected: true, isInternetReachable: undefined });

    expect(onlineManager.isOnline()).toBe(true);
  });

  it("tells TanStack Query when the app moves to the foreground or background", () => {
    const { emitAppState } = setup();

    emitAppState("background");
    expect(focusManager.isFocused()).toBe(false);

    emitAppState("active");
    expect(focusManager.isFocused()).toBe(true);
  });

  it("removes both listeners when disconnected", () => {
    const { disconnect, removeNetwork, removeAppState } = setup();

    disconnect();

    expect(removeNetwork).toHaveBeenCalled();
    expect(removeAppState).toHaveBeenCalled();
  });
});
