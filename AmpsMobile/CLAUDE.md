# AmpsMobile: technician app

Expo SDK 58, React Native 0.88, React 19, TypeScript (strict), Expo Router (file-based routing, typed routes), React Compiler enabled.

## Expo changes fast
Don't rely on remembered APIs. Before using an Expo/React Native API, check the docs for SDK 58: https://docs.expo.dev/versions/v58.0.0/ (index: https://docs.expo.dev/llms.txt).

## Commands
Run from `AmpsMobile/`:
```bash
npx expo install <package>   # always use this to add packages (picks SDK-compatible versions), not npm install <pkg>
npm run ios | npm run android  # native dev build (expo run:*), not Expo Go
npm start                     # Metro dev server
npx tsc --noEmit              # type-check
npm run lint                  # ESLint (eslint.config.js), including the Base* import rule
npm test                      # Jest (jest.config.js); npm run test:watch while developing
npm run test:e2e              # Maestro flows in .maestro/ on a running simulator or emulator (see "End-to-end flows")
npm run api:generate          # regenerate src/api from the running backend (see "API client")
npx expo-doctor               # dependency/config health
```

**App version:** `package.json` `version` is the single source. `app.config.ts` copies it into the Expo config (`app.json` has no `version`), and the app reads it at runtime as `APP_VERSION` from `@config` (`Constants.expoConfig.version`). Bump it with `npm version patch|minor|major`.

`ios/` and `android/` are generated (gitignored). Don't edit them by hand. After changing `app.json` (icons, splash, plugins), regenerate them with `npx expo prebuild --clean`.

## Layout
```
src/app/                 routes only (the URL map): _layout.tsx (app-wide providers), sign-in.tsx, (app)/ = signed-in routes in native tabs: (issues)/ (a Stack: the list, issues/[id], issues/[id]/edit), new-issue/, map, settings. Route files are one-line re-exports from @features
src/navigation/          app navigation used by the layouts: RootNavigator (auth guard + splash), useNavigationTheme
src/features/            one folder per area of the app: its service, screens and domain components together
  auth/                  service/ (session restore, sign-in/out, token in expo-secure-store; configureAuth, useAuth), sign-in/
  appearance/            service/ (dark-mode choice, applied with Appearance.setColorScheme, saved in AsyncStorage), dark-mode-switch/
  shared/                parts that belong to no feature: offline-banner/
  stations/              service/ (useStations, StationsApi, CITY_LABELS; mock/ = the backend's seeded stations and devices, served by createMockStationsApi until the backend has stations endpoints)
  issues/                service/ (useIssueList, useIssueDetails, useCreateIssue, useUpdateIssue, useDeleteIssue, polling for new issues), issue-list/ (IssueListScreen, FilterBar, ActiveFilters, FiltersModal, IssueRow, LoadMoreFooter), issue-details/ (IssueDetailsScreen, DetailCard, DetailRow, IssueHistory, DeleteIssueModal), issue-edit/ (IssueEditScreen, IssueEditForm), new-issue/ (NewIssueScreen, ManualIssueScreen), issue-form/ (title and text rules shared by the create and edit forms), issue-badges/ (StatusBadge, SeverityBadge), issue-permissions/ (canEditIssue, canDeleteIssue)
  settings/              SettingsScreen: the user, dark mode, sign out, app version
  map/                   MapScreen (under construction)
src/api/                 GENERATED client from the backend OpenAPI spec (@hey-api/openapi-ts). Never edit by hand
src/amps-ui/              the design system (see "amps-ui"), self-contained
  theme/                 tokens (COLORS, SPACING, RADIUS, TYPOGRAPHY…) + useTheme
  base/                  Base* wrappers around RN primitives and external UI packages
  hooks/                 UI-only hooks used by base components (useKeyboardVisible)
  navigation/            router-bound wrappers (TabNavigator); separate entry point @amps-ui/navigation
  composite/             (when needed) generic combinations of base components (Card, ListItem, ConfirmDialog…)
src/hooks/               generic, domain-free hooks (useIsOnline, useDebouncedValue)
src/config/              app-wide configuration: APP_VERSION, API_URL, the generated client's base-URL hook (api-client-config.ts), the TanStack Query client and its device wiring. Not UI tokens (amps-ui theme) or domain constants (their feature)
src/utils/               pure helpers (formatDateTime, ApiError); no React, no side effects
assets/images/           app icon, Android adaptive icon, splash (light/dark), favicon, logo
assets/index.ts          IMAGES: every image the app's code uses, required once here
```

## Naming
- **Files and folders:** kebab-case (`issue-row.tsx`, `use-issues.ts`), as in Expo Router route files.
- **Components:** PascalCase (`IssueRow`). Props type: `<Component>Props` (`IssueRowProps`).
- **Hooks:** `useX` (`useIssues`, `useCreateIssue`), in files named `use-x.ts`.
- **Constants:** `UPPER_SNAKE_CASE` for true constants, camelCase for config objects.
- **Booleans:** `is/has/can/should` prefix (`isLoading`, `hasFilters`).
- **Event props and handlers:** props are `onX` (`onPress`, `onSubmit`), handlers inside a component are `handleX`.

## Imports & exports
- **Path aliases** (defined in `tsconfig.json` `paths`, which Metro and Jest both read):

  | Alias | Maps to |
  |---|---|
  | `@amps-ui` | `src/amps-ui`: the router-free core |
  | `@amps-ui/navigation` | `src/amps-ui/navigation`: navigation wrappers (the only allowed deep import) |
  | `@navigation` | `src/navigation` |
  | `@features` | `src/features` (from `src/app/`); `@features/<name>` (from another feature) |
  | `@api` | `src/api` (generated) |
  | `@hooks` | `src/hooks` |
  | `@config` | `src/config` |
  | `@utils` | `src/utils` |
  | `@assets` | `assets/index.ts`: `IMAGES` map (`import { IMAGES } from "@assets"`) |
  | `@assets/*` | `assets/*` (only inside `assets/index.ts`) |

  Import through the alias's barrel (`import { BaseText, useTheme, SPACING } from "@amps-ui"`, `import { useAuth } from "@features/auth"`), not deep paths. No `../../` across folders; relative imports only within the same folder. When a new top-level folder is added (`utils/`), give it an alias of the same form (`@utils`) and an `index.ts` barrel.
- **Named exports everywhere.** The only default exports are route files in `src/app/`, because Expo Router requires them, and they get it by re-exporting a named screen: `export { SignInScreen as default } from "@features";`.
- **Barrels:** every folder that's imported from outside has an `index.ts` (`amps-ui/`, `amps-ui/base/`, each `base-*/`, `features/`, each feature and its `service/`).
  - Code must not import from its own folder's barrel (`@amps-ui` inside `amps-ui/`, `@features` inside `features/`), because that creates circular imports. Inside a folder, import relatively.
- **Dependency direction between folders:** `app` (routes) → `navigation` → `features` (UI → its own `service/`) → `api` → `config` / `utils`. Each folder may import from folders to its right, never to its left. `amps-ui` and generic `hooks` can be used by routes, navigation and features.

  | Folder | May import | Must not import |
  |---|---|---|
  | `app/` (routes) | `@features`, `@navigation`, plus what layouts need: `@amps-ui`, `@amps-ui/navigation`, `@config` | `@api`, `@features/*` (deep paths) |
  | `navigation/` | `expo-router`, `@amps-ui`, `@features` (barrel), `@config` | `@api`, `@features/*` (deep paths) |
  | `features/` (UI) | `@amps-ui`, `@hooks`, `@config`, `@assets`; its **own** files and `service/` (relative); another feature as `@features/<name>` | `@api`, `@navigation`, the `@features` barrel, another feature's internal files |
  | `features/*/service/` | `@api`, `@hooks`, `@config`; its own files (relative) | other features, `@navigation` |
  | `amps-ui/` | React Native, its own files (relative) | anything from the app: `@navigation`, `@features`, `@api`, `@hooks`, `@config`, its own barrel `@amps-ui` |
  | `hooks/` | `@config` | `@navigation`, `@features`, `@api` |
  | `config/`, `utils/` | nothing from the app | everything above |

  - **Features may use hooks; generic hooks must never import features.** Hooks hold logic and state, and components render it. Hook files contain no JSX.
  - **Only a feature's `service/` touches the generated API.** Screens and components get data through the service's hooks, never from `@api` directly.
  - ESLint enforces the table (`no-restricted-imports` per folder in `eslint.config.js`).
- Import order: React / React Native, then third-party packages, then alias imports (`@amps-ui`, `@features`, `@navigation`…), then relative imports. VS Code's organize-imports runs on save.
- Double quotes and semicolons, matching the existing files.

## TypeScript
- `strict` is on. No `any`; use `unknown` and narrow it. No non-null `!` without a comment explaining why it's safe.
- Use `type` for props, API models and unions. Use `interface` only when something needs extending.
- Model enums as string-literal unions (`type IssueStatus = "Open" | "InProgress" | "Resolved"`), with display labels next to the type in the feature's service (`features/issues/service/`). Only app-wide configuration goes in `src/config/`; UI constants are amps-ui theme tokens.
- Type route params: `useLocalSearchParams<{ id: string }>()`.
- App models (`features/*/service/types.ts`) are separate from generated DTO types (`@api`). Services map between them. The API is snake_case (`access_token`, `next_cursor`, query `device_id`), the app camelCase, so the mapping is where names change; `ApiError.fieldErrors` keeps the API's snake_case keys (`device_id`), so forms look errors up by those.

## Components
- Function components only.
- **One main component per file, named after the file** (`root-navigator.tsx` → `RootNavigator`). Anything with its own state, effects or logic is a main component, even if private, and gets its own file. Only small presentational helpers used by that file alone may share it. The same goes for hooks: a hook with real logic or a second user gets its own `use-x.ts`. Exceptions: a component's own sub-parts exposed on it (such as `Parent.Item`), and probe components inside test files.
- Styles go in `StyleSheet.create` at the bottom of the file. Use inline styles only for values computed at runtime. Take colors, spacing, radius and typography from `@amps-ui` (`useTheme()`, `SPACING`, `RADIUS`, `TYPOGRAPHY`), never hard-coded hex values or magic numbers.
- Use `FlatList` for lists (with `keyExtractor`, an empty-list component and pull-to-refresh), never `ScrollView` + `.map()`.
- Use `BasePressable` / `BaseButton` for touch targets (at least 44×44 pt, with `accessibilityRole` and `accessibilityLabel`).
- React Compiler is on, so don't add `useMemo`/`useCallback`/`memo` by default. Only add them for a measured need.

## amps-ui (design system)
`src/amps-ui/` is the app's own small design system. It's **self-contained**: it depends only on React Native (and wrapped UI packages) and its own files, never on app code, so it could become a separate package later. Everything else imports it through `@amps-ui`.

```
src/amps-ui/
├── theme/        tokens.ts (COLORS light/dark, SPACING, RADIUS, TYPOGRAPHY, MIN_TOUCH_SIZE), use-theme.ts, index.ts
├── base/         Base* components: the only code allowed to use RN UI primitives directly
├── hooks/        UI-only hooks the base components need (useKeyboardVisible); also exported from @amps-ui
├── navigation/   NOT part of the core: wrappers bound to expo-router (TabNavigator). Own barrel, imported as @amps-ui/navigation
├── composite/    (when needed) generic combinations of Base* components
└── index.ts      export * from "./base"; export * from "./hooks"; export * from "./theme"; (+ "./composite"). Never "./navigation"
```

**Core vs navigation.** The core (`theme`, `base`, `hooks`, `composite`) never imports `expo-router` or `navigation/`, so it works in any React Native app and could become a package without a router dependency. Everything bound to the router goes in `navigation/`. It's published as a second entry point, `@amps-ui/navigation`, the same way `@expo/ui` has `@expo/ui/swift-ui`. `navigation/` may import the core (relatively); the core never imports `navigation/`.
- `navigation/tab-navigator/`: `TabNavigator` wraps Expo Router's `NativeTabs` (a real UITabBar / Material bottom navigation). Callers pass `tabs` (`TabNavigatorTab`: route `name`, `title`, platform `icon`), and it applies the theme colours.
- Outside amps-ui, import only `@amps-ui` or `@amps-ui/navigation`, never deeper paths (`@amps-ui/base`).

**Three levels of components, each built only from the levels below:**

| Level | Where | What | Example |
|---|---|---|---|
| Base | `amps-ui/base/` | Wraps one RN primitive or external package, adding theme/defaults/a11y | `BaseText`, `BaseButton` |
| Composite | `amps-ui/composite/` | Combines base components into a **generic** pattern, with no domain knowledge | `Card`, `ListItem`, `ConfirmDialog`, `FormField` (label + `BaseTextField` + error) |
| Domain | `src/features/<feature>/` | Knows about issues or stations; built from composites and base components | `IssueRow`, `IssueForm`, `StatusBadge` |

- **Composite components use only `Base*` components and theme tokens,** not RN UI primitives. Base never imports from composite.
- **The test for where something goes:** if it mentions issues, stations or any API type, it's a domain component in its feature under `src/features/`. If it would make sense in any app, it belongs in `amps-ui`.
- **`Base*` is only for the wrappers in `amps-ui/base/`.** Composites and navigation components are named for their role, with no prefix (`Card`, not `BaseCard`; `TabNavigator`, not `BaseTabNavigator`). Avoid names that clash with the wrapped library's exports (not `NativeTabs` or `Tabs`, which Expo Router exports).
- Composites follow the same folder-per-component structure and testing rules as base components.

### Base components
Screens and domain components never use React Native UI primitives or third-party UI packages directly. They use `Base*` components from `@amps-ui` (`BaseText` instead of `Text`, `BaseView` instead of `View`, and so on).

**When to create a wrapper:**
- **External packages: always.** Every third-party UI package (date picker, icons, bottom sheet…) is used only through its `Base*` wrapper, so replacing or upgrading the package touches one folder. The wrapper exposes an API we define, not the package's full API.
  - **This includes the UI parts of navigation**, such as the tab bar: it's wrapped too, in `amps-ui/navigation/` (`TabNavigator`), and only the route layouts' plain navigators (`Stack`) come straight from `expo-router`. Domain code never receives navigation props.
- **React Native primitives: when the wrapper adds something**, such as theme colors and dark mode, typography variants, sensible defaults, accessibility or layout shorthands. Don't create a wrapper that only passes props through.
  - Existing: `BaseText` (variants `title | subtitle | body | caption`, theme color), `BaseView` (theme background, `padding`/`gap`, `row`, `hideWhenKeyboardVisible`), `BaseButton` (variants, loading, min touch size), `BaseTextField` (label, error, disabled; `ref` typed `BaseTextFieldRef` to move focus), `BaseScrollView` (wraps `react-native-keyboard-controller`'s `KeyboardAwareScrollView`: scrolls the focused input above the keyboard; theme background, content `padding`/`gap`, `verticalAlign` `top | center`, taps work while the keyboard is open), `BaseSwitch` (wraps `@expo/ui`'s universal `Switch` in a `Host` sized to its content; `label` required, follows the app's colour scheme), `BaseImage` (wraps `expo-image`; `alt` for screen readers, decorative when omitted; `tint` with a theme color, e.g. the monochrome logo), `BaseChip` (a pressable chip with a `selected` state, reported to screen readers; 44 pt touch target), `BaseModal` (wraps React Native's `Modal`: slides up, a page sheet on iOS, `onClose` for the close button, Android back and iOS swipe-down; a header with the title, a scrolling body and a `footer` slot for actions; its own `GestureHandlerRootView`, and Android's status-bar inset at the top). `BasePressable` (a themed touch target with a pressed state and the 44 pt minimum), `BaseCollapsible` (a header that opens and closes its content, reporting expanded/collapsed; `bordered` draws a card), `BaseSelect` (a dropdown: SwiftUI `Menu` on iOS, Compose's outlined `ExposedDropdownMenuBox` on Android), `BaseScreen`, `BaseBadge`, `BaseIcon` (SF Symbols / Material icons), `BaseList`, `BaseSpinner`, `BaseStatusBar`.

### React Native core vs `@expo/ui`
`@expo/ui` (installed, ~58.2.0) renders real native controls: SwiftUI on iOS, Jetpack Compose on Android. Both it and React Native core are used **only inside `Base*` wrappers**, so screens never know which one is underneath.

| Use React Native core | Use `@expo/ui` |
|---|---|
| Layout and structure (`View`), text, branded buttons | Date/time picker |
| Text fields and forms (full styling, form libraries) | Picker / dropdown, segmented control |
| Lists (`FlatList`: virtualized, pull-to-refresh) | Switch, slider |
| Anything that must look identical on both platforms and follow our tokens | Bottom sheet, context menu: complex native behavior users expect to feel native |

- **Rule of thumb:** if building it in React Native means re-creating complex native behavior (gestures, platform pickers, menus), use `@expo/ui`. If it's mostly layout and styling, use React Native.
- **Prefer the universal API** (`import { … } from "@expo/ui"`). Use `@expo/ui/swift-ui` / `@expo/ui/jetpack-compose` only inside a wrapper, and only for a control the universal API lacks.
- **Every `@expo/ui` component needs a `<Host>`**, and inside it React Native flexbox doesn't apply. The wrapper owns the `Host` and its sizing (`matchContents` breaks flexible controls such as `Slider`; give them a width instead), so callers pass normal props.
- **Theming reaches native controls only through `Host`'s `colorScheme` / `seedColor`.** Our spacing, radius and typography tokens don't apply inside, which is why branded elements stay on React Native.
- **Tests:** native controls don't render in Jest. A wrapper's tests mock `@expo/ui` and check the wrapper's own behavior (props passed through, `onChange`, accessibility).
- The SDK 58 docs show no stability label for `@expo/ui`. Keeping it behind wrappers means a control can be swapped for another library by changing one folder.

**Structure: one folder per component, in kebab-case:**
```
amps-ui/base/
├── base-text/
│   ├── base-text.tsx          component + BaseTextProps (named exports)
│   ├── index.ts               export { BaseText } from "./base-text"; export type { BaseTextProps } from "./base-text";
│   └── __tests__/
│       └── base-text.test.tsx
└── index.ts                   export * from "./base-text"; …
```
- Props extend the wrapped component's props where sensible (`type BaseTextProps = TextProps & { variant?: TextVariant }`), and the wrapper forwards the rest with `...rest`.
- Every base component has unit tests in `__tests__/<name>.test.tsx` (jest-expo + React Native Testing Library 14). Test behavior: rendering, variants, default props, accessibility props and press handlers.
  - In RNTL 14, `render` and `fireEvent` are **async**. Always `await` them (`await render(<BaseText>Hi</BaseText>)`), or the test fails.
  - Query by role, label or text (`getByRole`, `getByLabelText`, `getByText`), not by `testID` unless there's no accessible alternative. Assert with the built-in matchers (`toBeOnTheScreen`, `toHaveTextContent`, `toBeDisabled`…).
  - Jest only picks up files matching `src/**/__tests__/**/*.test.{ts,tsx}`.
  - Native packages that don't run in Jest are mocked once in `jest.setup.ts`: `react-native-keyboard-controller` and AsyncStorage use the mocks they ship, and `@expo/ui` uses `jest/mocks/expo-ui.tsx` (simple stand-ins for the parts we wrap, such as `Host` and `Switch`). When you wrap a new `@expo/ui` component, add its stand-in there.
- Add the new folder to `amps-ui/base/index.ts` when creating it.
- Inside `amps-ui`, import the theme relatively (`import { SPACING, useTheme } from "../../theme"`), never through `@amps-ui`.
- Base components read only theme tokens and their own props. They don't call data hooks or contain issue-specific logic.

**Enforcement:** ESLint `no-restricted-imports` blocks importing UI primitives (`View`, `ScrollView`, `Text`, `Pressable`, `TextInput`, `Image`…) from `react-native`, and wrapped third-party packages, everywhere except `src/amps-ui/**`. It also blocks `amps-ui` from importing app code or its own barrel, the amps-ui core from importing `expo-router` or `navigation/`, and code outside amps-ui from importing anything but its two entry points. Non-UI APIs (`StyleSheet`, `Platform`, `Alert`…) and lists stay allowed. **One exception:** `src/app/_layout.tsx` mounts the app-wide providers that wrapped libraries need, `GestureHandlerRootView` (`style={{ flex: 1 }}`, for gestures such as `BaseModal`'s) and `KeyboardProvider` (for `BaseScrollView`), once, outermost. Lint allows those two packages in that file only (`ROOT_PROVIDER_PACKAGES`). The blocked lists are `WRAPPED_RN_PRIMITIVES` (including `Modal`, wrapped by `BaseModal`), `WRAPPED_PACKAGES` (currently `expo-image`, `@expo/ui`, `react-native-keyboard-controller`, `expo-router/native-tabs`, `expo-symbols`, `expo-status-bar`, `react-native-screens/experimental`, `react-native-gesture-handler`) and `WRAPPED_PACKAGE_PATTERNS` (subpaths such as `@expo/ui/*`) in `eslint.config.js`. When you wrap a new third-party package, add it there in the same change.

## API client (`src/api/`, generated)
- Generated by `@hey-api/openapi-ts` (dev dependency, pinned to an exact version) with its Fetch client, from the backend's OpenAPI document at `http://localhost:8080/api/v1/swagger.json`. Config: `openapi-ts.config.ts`. **Never edit `src/api/` by hand.** When the backend changes, start it (`dotnet run --project src/Maintenance --launch-profile http`), run `npm run api:generate`, and adapt the services. `OPENAPI_URL=<url or file> npm run api:generate` reads another document.
- It's excluded from lint. Commit the generated files, so the app type-checks without the backend running.
- SDK functions are named from method and path (`postApiV1AuthLogin`, `getApiV1AuthMe`) and return `{ data, error, request, response }` instead of throwing; `response` is `undefined` when the request never reached the API. Services turn that into readable errors.
- **Base URL:** `API_URL` in `src/config/api-url.ts` is `EXPO_PUBLIC_API_URL` if set, otherwise `http://10.0.2.2:8080` on Android (the emulator's address for the host) and `http://localhost:8080` on iOS (the simulator shares the host). A physical phone needs the host's LAN IP in `.env.local` (`EXPO_PUBLIC_API_URL=http://192.168.x.x:8080`, gitignored), and the API must listen on that address. The generated client reads it through `src/config/api-client-config.ts` (`runtimeConfigPath`, with `baseUrl: false` so the document's server URL isn't baked in), so no request can go out without it.
- **Token:** `configureAuth()` attaches the auth store to the client (`api-session.ts`): every request gets `Authorization: Bearer <token>` while signed in, and a 401 to a request that carried a token signs the user out (a failed sign-in is a 401 without a token, so it doesn't). Other services never deal with tokens.
- The generated barrel doesn't export the client instance; `api-session.ts` imports it from `@api/client.gen`, the one deep `@api` import.
- Generated DTO types stay inside services. Screens and components use the app models their service exposes.
- **Errors:** services turn every failed SDK result into an `ApiError` (`@utils`): `toApiError(result)`, or `unwrap(result)` in a query function, which returns the data or throws. Its `kind` is `network` (no response: offline, wrong URL, server down), `unauthorized`, `forbidden`, `notFound`, `conflict`, `validation` (with `fieldErrors` from the ProblemDetails) or `server`, and `message` is written for users. Screens show `error.message` and decide by `kind`; they never read HTTP statuses. Only `network` and `server` are retryable.
- **Testing:** inject the SDK function (`createHttpAuthApi({ login })`), or create a client with a fake `fetch` (`createClient({ baseUrl, fetch })`). Don't make live calls from Jest: Jest's `Request` is Node's while `fetch` is React Native's `whatwg-fetch`, and the two don't work together, so a live request fails in Jest. In the app both come from `whatwg-fetch`, so check real calls on a simulator or emulator.

## Services (`src/features/<feature>/service/`)
Each feature owns its service: the logic, state and API access for that area. It lives in the feature's `service/` folder, so everything about one area is in one place, while the service stays separate from the feature's UI.

```
src/features/issues/service/       (example; auth/service/ is the existing one)
├── issues-service.ts              plain TS, no React: calls @api, maps DTOs → app models, normalizes errors into ApiError
├── configure-issues.ts            configureIssues(deps): creates the service once at startup; tests call it with fakes
├── use-issues.ts …                data hooks built on the service (TanStack Query)
├── types.ts                       app models (Issue, IssueStatus, IssueFilters…) and their display labels
├── index.ts                       the service's public API: configure function, hooks, types
└── __tests__/
```

- **Direction inside a feature:** the feature's UI imports its `service/` (relatively, through `service/index.ts`); the service never imports UI. The feature's `index.ts` re-exports the parts of the service other features may use (`auth` exports `useAuth`, `configureAuth`…).
- **No provider per service.** A service is created once by its `configureX(deps)` function, called at module scope in `src/app/_layout.tsx`; tests call the same function with fakes (an in-memory storage, a fake API). Adding a feature adds no provider.
- **Where state lives:**
  - **Fetched server data** (issue lists, details) lives in TanStack Query: query-key factory per resource, invalidate after mutations. The one `queryClient` (`src/config/query-client.ts`) is mounted with `QueryClientProvider` in `src/app/_layout.tsx`. Its defaults: data is fresh for 30 s; queries retry network and server errors up to twice and never retry a 4xx; mutations never retry automatically (a create could apply twice), the user retries them.
  - **Network and foreground:** React Native has no browser focus or online events, so `connectQueryToDevice()` (called once in `_layout.tsx`) feeds TanStack Query the network state from `expo-network` (queries and mutations pause while offline and resume when back) and `AppState` (stale data refetches when the app returns to the foreground). `useIsOnline()` (`@hooks`) exposes the online state to the UI. `OfflineBanner` (`features/shared/`, mounted below `RootNavigator` in `_layout.tsx`) shows it on every screen: an in-flow strip at the bottom (it takes space instead of covering content), announced as an alert.
  - **Sign-out clears the cache:** `_layout.tsx` subscribes to the auth store and calls `queryClient.clear()` when the status becomes `"signedOut"`, so the next user never sees the previous user's data. The auth service itself doesn't know about the query client.
  - **Client state shared across screens** (the auth session and status, later active filters or a draft issue) lives in a small store in the service: `getState` / `subscribe` (`auth-store.ts`), read by the service's hook with React's `useSyncExternalStore`. Not in a React context.
  - **State used by one screen** stays in that screen's `useState`.
- **The `*-service.ts` file is plain TypeScript.** No React, so it can be unit-tested with a mocked API client. Its store and hooks are the layer on top.
- **Services don't import other features.** Shared concerns go through the API client: the auth service sets the token or interceptor on the client once, so the issues service never knows about tokens. If a dependency is truly needed, pass it in explicitly (in the `configureX` deps).
- **Provider order** in `src/app/_layout.tsx`: outermost are app-wide providers (`GestureHandlerRootView`, `KeyboardProvider`, `QueryClientProvider`), then `ThemeProvider` (navigation colours), then `RootNavigator`. Services add no providers (see above).
- **Issues:**
  - `configureIssues({ api })` in `src/app/_layout.tsx` sets the `IssuesApi`; the real one is `createHttpIssuesApi()` (`http-issues-api.ts`), the only file that knows the API's snake_case names. Query keys come from `issueKeys` (`issue-keys.ts`): `["issues", "list", filters]` per filter combination.
  - `useIssueList(filters)` is a `useInfiniteQuery` over the keyset cursor (`next_cursor`/`has_more`); pull-to-refresh refetches the loaded pages. While it's mounted, `usePollNewIssues` asks every 15 s for issues newer than the list's newest one and prepends them (skipping ones it has); if more than one poll's worth are waiting, it reloads the list instead. Edits and deletes by others only show on refresh (delta sync is a README "Next steps" item).
  - `useCreateIssue()` prepends the created issue to every cached list whose filters it matches (`matchesFilters` in `issue-list-cache.ts`), without refetching; a list with a search is reloaded instead, because the server also searches the description, which `Issue` doesn't carry.
  - Filters on the list screen are screen state. `FilterBar` at the top holds the search field (applied 300 ms after typing stops, trimmed, with `useDebouncedValue`) and the Filters button, which opens `FiltersModal` (my issues, status, severity, category, source, city, station). Applied modal filters show as removable chips under the bar (`ActiveFilters`). The modal edits a draft that only Apply commits; the screen remounts it with a new `key` each time it opens, so it starts from the applied filters. The station chips are narrowed to the chosen city, and choosing another city clears a station outside it. The screen loads the stations with `useStations()` (`@features/stations`) and passes them to `FiltersModal` and `ActiveFilters`, which name the station on its chip. There's no device filter yet (needs a devices endpoint; README "Next steps").
  - `useIssueDetails(id)` shows the issue from any loaded list at once (`findCachedIssue`) and fills in the details (description, reporter, history) when `GET /issues/{id}` answers. `useUpdateIssue(id)` saves with the version the edit started from (a stale one is a `conflict` ApiError), then puts the saved issue into the details and every loaded list, or takes it out of a list it no longer matches. `useDeleteIssue(id)` sends `{ reason, note }` (`IssueDeletion`) and takes the issue out of every loaded list.
  - Loading more: the next page tries three times (the query client's retry rule); then `loadMoreError` is set and `LoadMoreFooter` shows "Connection lost" (network) or "Couldn't load more issues" with Try again. Scrolling doesn't retry after a failure; only `retryLoadMore` or a refresh does.
  - The filters include `scope` ("My issues": Assigned to me / Reported by me), which the API applies to the signed-in user. The cache can't check it (Issue has no reporter, and the service doesn't know who's signed in), so `matchesFilters` returns null for it and such lists reload after a create or edit.
  - **Permissions:** the API decides who sees and changes what (everyone sees every issue; edit: admin, reporter or assignee; delete: admin or reporter). `issue-permissions/` mirrors the edit and delete rules only to decide which buttons to show; the edit screen also checks it, since the route can be opened directly.
  - **Details screen:** title and badges in the header; Location, Details, Timeline, Description and Resolution cards (`DetailCard` with separators between `DetailRow`s); the history in a bordered `BaseCollapsible`; Edit and Delete in a bar fixed at the bottom. Delete opens `DeleteIssueModal`, which asks for a reason (and a note for Other) before deleting.
  - **Edit screen** (`/issues/[id]/edit`): react-hook-form + zod (`issue-edit-schema.ts`, sharing `issue-form/`'s text rules with the new-issue form), Save and Abort fixed at the bottom. `usePreventRemove` asks before discarding changes on every way out (Abort, Back, Android back, the iOS swipe); after a save or a conflict reload it leaves without asking.
  - Display labels (`ISSUE_STATUS_LABELS`, `ISSUE_SEVERITY_LABELS`, `ISSUE_CATEGORY_LABELS`, `ISSUE_SOURCE_LABELS`, `ISSUE_LIST_SCOPE_LABELS`, `ISSUE_DELETE_REASON_LABELS`) are next to the types in `service/types.ts`.
- **Stations:**
  - `configureStations({ api: createMockStationsApi() })` in `src/app/_layout.tsx`. The backend has no stations or devices endpoints yet, so the mock serves `service/mock/` (`MOCK_STATIONS`, `MOCK_DEVICES`): the stations and devices `DemoStationSeeder` and `DemoDeviceSeeder` create, with the ids a fresh database gives them. A database seeded by an older seeder can have other device ids; station ids match. Keep the mock in step when the seeders change. Once the endpoints exist, an HTTP `StationsApi` replaces the mock in that one line.
  - `useStations()` loads them once per session (`staleTime: Infinity`).
  - The issues service doesn't import it (services don't import other features), so `City` and `DeviceModel` are also defined in `issues/service/types.ts`; the stations feature exports `CITY_LABELS` for the UI.
- **Appearance:** `configureAppearance({ storage })` in `src/app/_layout.tsx` re-applies the saved choice at startup. The dark-mode switch on the Settings screen calls `Appearance.setColorScheme("light" | "dark")`, so `useTheme()`, the navigation colours, native `@expo/ui` controls and the keyboard all follow without a theme context; before the first toggle the app follows the phone. The choice is saved in AsyncStorage under `amps.appearance.colorScheme` (best effort: a failed save still changes the current session).
- **Auth:**
  - The session (access token, expiry, user) is stored by `secure-session-storage.ts` in `expo-secure-store` under `amps.auth.session`, with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. Never AsyncStorage, which isn't encrypted; it's only for non-secret preferences such as the dark-mode choice. Not available on web.
  - Backend calls go through the injected `AuthApi` interface (`signIn`, optional `signOut`). The real one is `createHttpAuthApi()` (`http-auth-api.ts`, `POST /api/v1/auth/login`), which maps the DTO to the app's `AuthSession` (`user`: numeric `id`, `name`, `email`, `role` `"Technician" | "Admin"`) and throws readable messages for a 401, a network failure and other errors. `configureAuth({ api, storage })` creates the service and its store (`auth-store.ts`: status `"loading" | "signedIn" | "signedOut"` and the session) and starts restoring the saved session. `useAuth()` throws a clear error if it wasn't called.
  - Expired or unreadable sessions are cleared on start, and the user is signed out. Sign-out always clears the local session; a failing server-side logout is ignored.
  - **Wiring:** `src/app/_layout.tsx` calls `configureAuth()` at module scope, so restoring the session starts before the first render; `RootNavigator` (`src/navigation/`) reads `useAuth()` for its guards. While the session loads, the native splash stays visible: `SplashScreen.preventAutoHideAsync()` runs at module scope in `_layout.tsx`, and `RootNavigator` renders nothing and then calls `SplashScreen.hide()` once status isn't `"loading"`.
  - **Signed-in navigation:** `src/app/(app)/_layout.tsx` is a `TabNavigator` with four tabs: Issues, New issue, Map and Settings. The Issues tab is a `Stack` (`(issues)/_layout.tsx`, no header) so the details and edit screens push inside the tab and Back returns to the list. Each screen draws its own header row (Back, title). The root layout's `GestureHandlerRootView` is used once; only a React Native `Modal` needs its own, inside its `Base*` wrapper.
  - **Navigation colours:** `useNavigationTheme()` (`src/navigation/`) maps amps-ui colours (light/dark) into Expo Router's `ThemeProvider`, which `src/app/_layout.tsx` mounts, so headers and the tab bar follow our tokens. It lives outside amps-ui so the core doesn't depend on the router. Don't hard-code header or tab bar colours in screen options.
  - **Route protection:** `RootNavigator`'s `Stack` uses `<Stack.Protected guard={isSignedIn}>` around the `(app)` group and `guard={!isSignedIn}` around `sign-in`. Every route inside `src/app/(app)/` is protected automatically; put new signed-in route files there (the screen itself goes in its feature under `src/features/`).
  - **Demo accounts:** `DEMO_ACCOUNTS` (`admin1@amps.dev` / `admin1` and `technician1@amps.dev` / `technician1`, shown on the sign-in screen) are among the users the backend seeds in Development (`technician1`…`technician8`, `admin1`, `admin2`; each password is the email's local part). A session saved in an older format (for example a string `id`) is treated as unreadable and cleared, so the user signs in again.
- Every service has unit tests for its `*-service.ts` (mocked API) and its store and hooks (configured with fakes through `configureX`).

## Features, screens & data
- **Routes vs screens.** Expo Router treats every file in `src/app/` as a route, so nothing else lives there. A route file is one line, `export { IssueDetailsScreen as default } from "@features";`. Only `_layout.tsx` files hold more: providers, navigators and screen options. Screens live in their feature.
- **One folder per feature** (an area of the app), holding its screens and domain components, one folder per screen or component:
  ```
  src/features/issues/
  ├── issue-list/
  │   ├── issue-list-screen.tsx   IssueListScreen (named export)
  │   ├── filter-bar.tsx          part used only by this screen
  │   ├── index.ts
  │   └── __tests__/
  ├── issue-details/              IssueDetailsScreen, its parts and hooks
  ├── issue-form/                 IssueForm: used by the create and edit screens
  ├── status-badge/               StatusBadge: used across issue screens
  └── index.ts                    the feature's public API: its screens, and what other features may use
  ```
  Add each feature to `src/features/index.ts`.
- **Where a part goes:** a part or hook stays in its screen's folder until a second screen needs it. Then it moves up to its own folder at the feature's root (`issue-form/`). If another feature needs it too, export it from the owning feature's `index.ts`; if it belongs to no feature, it goes to `features/shared/`. Generic UI goes to `amps-ui`, generic hooks to `src/hooks/`, logic to the service.
- **Between features:** import another feature only as `@features/<name>` (its `index.ts`), never its internal files. Inside `src/features/`, never import the `@features` barrel, because that would be circular. Lint enforces both.
- **Screens are tested without the router:** call the feature's `configureX` with fakes, render the screen, and mock `expo-router` hooks only where the screen calls them.
- Screens stay thin. They compose the feature's components and call service hooks, but don't call `fetch`, `@api` or contain business logic.
- Local UI state uses `useState`. No global store (Redux, Zustand…) unless a real need appears; shared client state lives in the service's store.
- Every data screen handles **loading, empty and error** states, and errors have a retry. Deleting always asks for confirmation.
- Dates come from the API as UTC ISO strings. Format them for display with helpers in `src/utils/`, and don't add a date library unless it's needed.

## Adding a library
Install with `npx expo install`. Before adding one, check that it supports the New Architecture and SDK 58, and that it's justified: every dependency is something to explain at the demo. Already set up: react-hook-form + zod (forms and validation), `expo-secure-store` (auth tokens), `expo-symbols` (SF Symbols for `BaseIcon`; native, needs a rebuild), jest-expo + React Native Testing Library (tests), ESLint with eslint-config-expo, `react-native-keyboard-controller` (keyboard handling, behind `BaseScrollView`; needs `react-native-reanimated`, already installed), `@react-native-async-storage/async-storage` (non-secret preferences: the dark-mode choice), `@tanstack/react-query` (server state), `expo-network` (online state for TanStack Query; native, needs a rebuild), `@hey-api/openapi-ts` (dev only: generates `src/api/`; installed with `npm install -D -E`, since it isn't a runtime package `npx expo install` manages).

## End-to-end flows (`.maestro/`)
Maestro drives the installed dev build on a booted simulator or emulator, with Metro and the API running: `npm run test:e2e` (needs the Maestro CLI: `brew install mobile-dev-inc/tap/maestro`, Java 17+).
- `flows/` (run in the order `config.yaml` gives): 01 the admin's list and the "My issues" filter, 02 edit and the discard prompt, 03 the delete sheet's reason rules, 04 technician1's Edit/Delete buttons on their own, an assigned and someone else's issue. `subflows/` holds the sign-in and "open the first issue" steps.
- **They change no data:** 02 discards its edit and 03 cancels the delete, so they can run against any database.
- **No fixed ids or titles:** the admin flows open the first issue in the list (a row's accessibility label is its whole summary, matched as a regex). Flow 04's `scripts/find-technician-issues.js` asks the API (read-only, `API_URL`, default `http://localhost:8080`, from the host) for an issue assigned to technician1 but reported by someone else, and one technician1 neither reported nor is assigned to.
- A field's label and its input share the same accessibility text, so tap fields with `index: -1` (the input).

## Before calling a change done
- `npx tsc --noEmit`, `npm run lint` and `npm test` pass.
- A new or changed base component or service has unit tests that cover the change.
- No leftover `console.log` or commented-out code.
- The change has been checked on a running app (Android emulator or iOS simulator).

## Branding
The logo is black line art. Icons are generated from it: black on white for the app icon, transparent for the adaptive and splash images, and white for the dark splash. Keep that colour scheme unless asked otherwise.
