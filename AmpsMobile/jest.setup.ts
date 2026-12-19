jest.mock("react-native-keyboard-controller", () => jest.requireActual("react-native-keyboard-controller/jest"));
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
// Native SwiftUI/Compose controls can't render in Jest; this stands in for the @expo/ui parts we wrap.
jest.mock("@expo/ui", () => jest.requireActual("./jest/mocks/expo-ui"));
