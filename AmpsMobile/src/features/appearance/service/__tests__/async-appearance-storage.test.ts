import AsyncStorage from "@react-native-async-storage/async-storage";

import { createAsyncAppearanceStorage } from "../async-appearance-storage";

describe("createAsyncAppearanceStorage", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("loads what it saved", async () => {
    const storage = createAsyncAppearanceStorage();

    await storage.save("dark");

    await expect(storage.load()).resolves.toBe("dark");
  });

  it("loads nothing when no choice was saved", async () => {
    await expect(createAsyncAppearanceStorage().load()).resolves.toBeNull();
  });

  it("ignores a stored value that isn't a colour scheme", async () => {
    await AsyncStorage.setItem("amps.appearance.colorScheme", "sepia");

    await expect(createAsyncAppearanceStorage().load()).resolves.toBeNull();
  });
});
