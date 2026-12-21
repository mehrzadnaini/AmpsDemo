# Mobile app

React Native with Expo (SDK 58), TypeScript and Expo Router, for iOS and Android.

## Architecture
- Organized by feature: `issues`, `auth`, `stations`, `settings`…
- Each feature owns its screens and its service (data and API calls)
- Routes (`app/`) are only the URL map

## Design system (amps-ui)
- Follows Atomic Design, used by every screen
- Base components (atoms) wrap React Native and UI packages (`BaseText`, `BaseButton`, `BaseSelect`…)
- Feature components (`IssueRow`) are built from base components
- Theme tokens for colors, spacing and typography; light and dark mode
### Advantages
- Changing a UI package touches only its base wrapper
- Reusable, so new screens are built faster
- Easy to test: small components with one job
### Drawbacks
- More complex structure
- Base components take time to build first
- More files and folders

## API and communication
- API client generated from the backend's OpenAPI document, so types match the API
- React Query for caching, error handling and request status (`isPending`, `isError`…)
- Polls every 15 seconds for new issues and adds them to the top of the list
### Advantages
- API changes show up as type errors, not bugs at runtime
- No hand-written fetch, loading or error code in each screen
- Cached data shows at once while it refreshes in the background
### Drawbacks
- The client must be regenerated when the API changes
- Cached data can be briefly out of date
- Wrong query keys mean screens don't refresh after a change

## Security
- Route guard (`Stack.Protected`): app screens only with a valid token, otherwise the sign-in screen
- Token stored with `expo-secure-store` (iOS Keychain, Android Keystore), not plain storage
- Expired token on app start: the user signs in again
- A 401 from the API signs the user out

## Conventions
- Imports through aliases and barrels (`@amps-ui`, `@features/auth`), no deep paths
- Dependencies go one way: routes → navigation → features → API
- Screens use only amps-ui components, never React Native or UI libraries directly
- Colors, spacing and fonts from theme tokens, no hard-coded values
- App models separate from API types: the API is snake_case, the app camelCase
- Minimal comments: only the *why*
- Import rules and folder boundaries enforced by ESLint

## Not covered
### State manager or local database
- State manager (e.g. Redux, Zustand) or local database (e.g. SQLite, WatermelonDB)
- Required in production, as data on the phone grows (offline queue, drafts, settings)

## Suggestions
- Translations (i18n)
- Crash and error reporting (e.g. Sentry)
- Over-the-air updates (EAS Update)
- Push notifications (e.g. assigned to me, status changed); needs a backend service too
- Config per environment in `app.config.ts` (dev, staging, production: app name, bundle id, API URL)
- Real-time updates over WebSocket (SignalR), instead of polling every 15 seconds
- QR code scan: read the device id from the charger and fill in the form
- Bluetooth: connect to the charger to read its id and error codes
- Station record: go through every device at a station and record its issues in one pass
- Map of stations: find the nearest one and its open issues
- Accessibility: meet WCAG 2.2, at least level A
