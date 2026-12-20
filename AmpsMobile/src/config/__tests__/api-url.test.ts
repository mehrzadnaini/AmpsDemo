const originalEnvUrl = process.env.EXPO_PUBLIC_API_URL;

function loadApiUrl(os: "ios" | "android"): string {
  let apiUrl = "";
  jest.isolateModules(() => {
    jest.doMock("react-native", () => ({ Platform: { OS: os } }));
    apiUrl = jest.requireActual<typeof import("../api-url")>("../api-url").API_URL;
  });
  return apiUrl;
}

beforeEach(() => {
  delete process.env.EXPO_PUBLIC_API_URL;
});

afterAll(() => {
  if (originalEnvUrl !== undefined) {
    process.env.EXPO_PUBLIC_API_URL = originalEnvUrl;
  }
});

describe("API_URL", () => {
  it("uses localhost on iOS", () => {
    expect(loadApiUrl("ios")).toBe("http://localhost:8080");
  });

  it("uses the emulator's address for the host on Android", () => {
    expect(loadApiUrl("android")).toBe("http://10.0.2.2:8080");
  });

  it("prefers EXPO_PUBLIC_API_URL on every platform", () => {
    process.env.EXPO_PUBLIC_API_URL = "http://192.168.1.20:8080";

    expect(loadApiUrl("ios")).toBe("http://192.168.1.20:8080");
    expect(loadApiUrl("android")).toBe("http://192.168.1.20:8080");
  });
});
