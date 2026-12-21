# Charging Station Maintenance

Field technicians log issues they find at EV charging stations from their phone, then track them through to resolution.

- **AmpsBackend/**: REST API in C# / ASP.NET Core (.NET 10), with PostgreSQL.
- **AmpsMobile/**: the technician app in React Native / Expo (TypeScript, Expo Router).

**Documentation** (decisions, time spent, database, backend, mobile, tests): see [docs/](docs/0_general.md).

## Screenshots
| Issue list: cards | Issue list: table | Filters | Issue details |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/issue-list-cards.png" width="200" alt="Issue list as cards"> | <img src="docs/images/issue-list-table.png" width="200" alt="Issue list as a table"> | <img src="docs/images/issue-filters.png" width="200" alt="Filters panel"> | <img src="docs/images/issue-details.png" width="200" alt="Issue details"> |

| Edit an issue | New issue | Manual entry | Dark mode |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/issue-edit.png" width="200" alt="Edit issue form"> | <img src="docs/images/new-issue.png" width="200" alt="Ways to log a new issue"> | <img src="docs/images/manual-entry.png" width="200" alt="New issue form"> | <img src="docs/images/issue-list-cards-dark.png" width="200" alt="Issue list in dark mode"> |

## Requirements
- [Docker Desktop](https://www.docker.com/products/docker-desktop/): the database and the API
- [Node.js](https://nodejs.org) 22.13 or newer: the app
- **iOS:** Xcode 26.4+ with an iOS 16.4+ simulator, and CocoaPods (`brew install cocoapods`)
- **Android:** Android Studio with an Android 7+ emulator, JDK 17, `JAVA_HOME` and `ANDROID_HOME` set
- Optional: [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) to run or test the API from source; [Maestro](https://maestro.dev) for end-to-end tests

The app is a development build, not Expo Go. The first `npm run ios` or `npm run android` takes several minutes.

## Run it
```bash
# 1. Database and API (http://localhost:8080), with demo data
docker compose up -d --build

# 2. The app, in a second terminal
cd AmpsMobile
npm install
npm run ios        # or: npm run android (with an emulator running)
```
- Swagger UI: http://localhost:8080/api/v1
- Fresh database: `docker compose down -v`, then `docker compose up -d --build`
- API from source instead: `docker compose up -d db`, then `cd AmpsBackend && dotnet run --project src/Maintenance --launch-profile http`

## Sign in
| Role | Email | Password | Can |
|---|---|---|---|
| Admin | `admin1@amps.dev` | `admin1` | see, edit and delete every issue |
| Technician | `technician1@amps.dev` | `technician1` | see every issue; edit the ones they reported or are assigned to; delete the ones they reported |

## How the app finds the API
- iOS simulator: `http://localhost:8080`, no setup
- Android emulator: `http://10.0.2.2:8080`, no setup
- Physical phone on Wi-Fi: put `EXPO_PUBLIC_API_URL=http://<your LAN IP>:8080` in `AmpsMobile/.env.local`, then restart Metro
- Android phone on a USB cable: forward the ports and point the app at `localhost` (`10.0.2.2` works only in the emulator):
  ```bash
  adb reverse tcp:8080 tcp:8080   # the API
  adb reverse tcp:8081 tcp:8081   # Metro
  echo 'EXPO_PUBLIC_API_URL=http://localhost:8080' > AmpsMobile/.env.local
  cd AmpsMobile && npx expo start --clear
  ```
  `--clear` is needed because Expo bakes `EXPO_PUBLIC_*` values into the bundle. Run `adb reverse` again after reconnecting the cable.

## Tests
```bash
cd AmpsBackend && dotnet test        # needs Docker running
cd AmpsMobile && npm test
cd AmpsMobile && npm run test:e2e    # Maestro, with the API and the app running
```
