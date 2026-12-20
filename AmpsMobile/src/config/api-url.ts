import { Platform } from "react-native";

const API_PORT = 8080;
// The Android emulator reaches the host machine at 10.0.2.2; its own localhost is the emulator.
const DEFAULT_API_HOST = Platform.OS === "android" ? "10.0.2.2" : "localhost";

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${DEFAULT_API_HOST}:${API_PORT}`;
