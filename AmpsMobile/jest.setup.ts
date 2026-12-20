jest.mock("react-native-keyboard-controller", () => jest.requireActual("react-native-keyboard-controller/jest"));
jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
// Native SwiftUI/Compose controls can't render in Jest; this stands in for the @expo/ui parts we wrap.
jest.mock("@expo/ui", () => jest.requireActual("./jest/mocks/expo-ui"));
// The native safe-area view can't measure in Jest; a plain View keeps its props for assertions.
jest.mock("react-native-screens/experimental", () => ({ SafeAreaView: jest.requireActual("react-native").View }));
// Native SF Symbols / Material Symbols views can't render in Jest; a plain View keeps their props for assertions.
jest.mock("expo-symbols", () => ({ SymbolView: jest.requireActual("react-native").View }));
