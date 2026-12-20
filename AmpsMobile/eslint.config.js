// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

// Non-UI APIs (StyleSheet, Platform, Alert, lists…) stay allowed everywhere.
const WRAPPED_RN_PRIMITIVES = [
  "View",
  "ScrollView",
  "Text",
  "TextInput",
  "Pressable",
  "TouchableOpacity",
  "TouchableHighlight",
  "TouchableWithoutFeedback",
  "Button",
  "Image",
  "ImageBackground",
  "Switch",
  "SafeAreaView",
  "Modal",
  "ActivityIndicator",
  "FlatList",
  "SectionList",
  "RefreshControl",
];

const WRAPPED_PACKAGES = [
  { name: "expo-image", message: "Use BaseImage from @amps-ui instead." },
  { name: "@expo/ui", message: "Native @expo/ui controls are used only through Base* wrappers in @amps-ui." },
  {
    name: "react-native-keyboard-controller",
    message: "Use BaseScrollView from @amps-ui instead. Only src/app/_layout.tsx mounts KeyboardProvider.",
  },
  {
    name: "expo-router/native-tabs",
    message: "Use TabNavigator from @amps-ui/navigation instead.",
  },
  { name: "expo-symbols", message: "Use BaseIcon from @amps-ui instead." },
  { name: "expo-status-bar", message: "Use BaseStatusBar from @amps-ui instead; it's mounted once in src/app/_layout.tsx." },
  {
    name: "react-native-screens/experimental",
    message: "Use BaseScreen from @amps-ui instead.",
  },
  {
    name: "react-native-gesture-handler",
    message: "Use Base* wrappers from @amps-ui. Only src/app/_layout.tsx mounts GestureHandlerRootView.",
  },
];

const WRAPPED_PACKAGE_PATTERNS = [
  {
    group: ["@expo/ui/*"],
    message: "Native @expo/ui controls are used only through Base* wrappers in @amps-ui.",
  },
];

const BASE_WRAPPER_PATHS = [
  {
    name: "react-native",
    importNames: WRAPPED_RN_PRIMITIVES,
    message: "Use the Base* component from @amps-ui (e.g. BaseView, BaseText) instead.",
  },
  ...WRAPPED_PACKAGES,
];

/** Matches the alias (`@x`, `@x/...`) and relative paths (`../x`, `../../x/...`). */
const noImport = (folder, message) => ({
  group: [`@${folder}`, `@${folder}/*`, `**/${folder}`, `**/${folder}/*`],
  message,
});

const NO_API_IN_UI = noImport("api", "Only a feature's service/ folder may use the generated API client. Use the service's hooks instead.");
const FEATURES_BARREL_ONLY = {
  group: ["@features/*"],
  message: "Outside src/features import only the @features barrel.",
};
const NO_FEATURE_INTERNALS = {
  // A regex, because the glob "@features" would also match "@features/<name>", which is allowed.
  regex: "^@features(/[^/]+/.+)?$",
  message: "Inside src/features import another feature as @features/<name> (its index.ts): not the @features barrel (circular) or its internal files.",
};
const NO_FEATURES_BELOW = noImport("features", "Features sit on top: only src/app and src/navigation import them.");
const NO_NAVIGATION_BELOW = {
  // Alias only: a relative "**/navigation" pattern would also match @amps-ui/navigation.
  group: ["@navigation", "@navigation/*"],
  message: "Only src/app layouts import @navigation.",
};
const NO_API_IN_HOOKS = noImport("api", "Generic hooks must not call the API. Put it in a service.");
const SERVICE_IS_SELF_CONTAINED = {
  // Within a service use relative imports. Shared concerns go through the API client or are passed in explicitly.
  group: ["@features", "@features/*"],
  message: "A service uses only its own files and the API client, never other features.",
};

const AMPS_UI_IS_SELF_CONTAINED = "amps-ui must not depend on app code, so it could become a separate package.";
const AMPS_UI_RULES = [
  // Aliases only: relative patterns would clash with amps-ui's own subfolder names.
  {
    group: ["navigation", "features", "api", "hooks", "config", "assets"].flatMap((folder) => [`@${folder}`, `@${folder}/*`]),
    message: AMPS_UI_IS_SELF_CONTAINED,
  },
  {
    group: ["@amps-ui", "@amps-ui/*"],
    message: "Inside amps-ui use relative imports; importing its own barrel creates circular imports.",
  },
];

const AMPS_UI_CORE_IS_ROUTER_FREE = [
  {
    group: ["expo-router", "expo-router/*", "**/navigation", "**/navigation/*"],
    message: "amps-ui core is router-free. Navigation wrappers live in amps-ui/navigation (imported as @amps-ui/navigation).",
  },
];

const AMPS_UI_ENTRY_POINTS = {
  group: ["@amps-ui/*", "!@amps-ui/navigation"],
  message: "Import amps-ui through its entry points: @amps-ui or @amps-ui/navigation.",
};

const NO_COMPOSITE_IN_BASE = {
  group: ["**/composite", "**/composite/*"],
  message: "Base components never import composites; composites are built from base components.",
};

const NOTHING_FROM_APP = ["amps-ui", "navigation", "features", "hooks", "api"].map((folder) =>
  noImport(folder, "config/utils must not depend on app code."),
);

const TS = "*.{ts,tsx}";
const ROOT_LAYOUT = "src/app/_layout.tsx";
const FEATURE_SERVICES = "src/features/*/service/**";
const ROOT_PROVIDER_PACKAGES = ["react-native-gesture-handler", "react-native-keyboard-controller"];
const restrict = (paths, patterns) => ({ "no-restricted-imports": ["error", { paths, patterns }] });
const restrictUi = (patterns) => restrict(BASE_WRAPPER_PATHS, [...WRAPPED_PACKAGE_PATTERNS, AMPS_UI_ENTRY_POINTS, ...patterns]);

module.exports = defineConfig([
  expoConfig,
  {
    // src/api is generated by @hey-api/openapi-ts: never edited by hand, so never linted.
    ignores: ["dist/*", "android/*", "ios/*", ".expo/*", "src/api/**"],
  },
  // Each file matches exactly one block below. A later block would replace (not merge) the rule's options.
  {
    files: [`src/app/**/${TS}`],
    ignores: [ROOT_LAYOUT],
    rules: restrictUi([NO_API_IN_UI, FEATURES_BARREL_ONLY]),
  },
  {
    // The root layout mounts the providers these libraries need once for the whole app.
    files: [ROOT_LAYOUT],
    rules: restrict(
      BASE_WRAPPER_PATHS.filter(({ name }) => !ROOT_PROVIDER_PACKAGES.includes(name)),
      [...WRAPPED_PACKAGE_PATTERNS, AMPS_UI_ENTRY_POINTS, NO_API_IN_UI, FEATURES_BARREL_ONLY],
    ),
  },
  {
    files: [`src/navigation/**/${TS}`],
    rules: restrictUi([NO_API_IN_UI, FEATURES_BARREL_ONLY, NO_NAVIGATION_BELOW]),
  },
  {
    files: [`src/features/**/${TS}`],
    ignores: [FEATURE_SERVICES],
    rules: restrictUi([NO_API_IN_UI, NO_FEATURE_INTERNALS, NO_NAVIGATION_BELOW]),
  },
  {
    // The only code that may call the generated API client.
    files: [FEATURE_SERVICES],
    rules: restrictUi([SERVICE_IS_SELF_CONTAINED, NO_NAVIGATION_BELOW]),
  },
  {
    // With navigation/, the only places allowed to use RN UI primitives and wrapped packages directly.
    files: [`src/amps-ui/**/${TS}`],
    ignores: ["src/amps-ui/composite/**", "src/amps-ui/navigation/**"],
    rules: restrict([], [...AMPS_UI_RULES, ...AMPS_UI_CORE_IS_ROUTER_FREE, NO_COMPOSITE_IN_BASE]),
  },
  {
    files: [`src/amps-ui/composite/**/${TS}`],
    rules: restrictUi([...AMPS_UI_RULES, ...AMPS_UI_CORE_IS_ROUTER_FREE]),
  },
  {
    files: [`src/amps-ui/navigation/**/${TS}`],
    rules: restrict([], AMPS_UI_RULES),
  },
  {
    files: [`src/hooks/**/${TS}`],
    rules: restrictUi([NO_FEATURES_BELOW, NO_API_IN_HOOKS, NO_NAVIGATION_BELOW]),
  },
  {
    files: [`src/config/**/${TS}`, `src/utils/**/${TS}`],
    rules: restrictUi(NOTHING_FROM_APP),
  },
]);
