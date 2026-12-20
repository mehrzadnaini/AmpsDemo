# Charging Station Maintenance

Technical interview case. Field technicians log issues found at EV charging stations from their phone and track them through to resolution.

- **AmpsBackend/**: REST API, C# / ASP.NET Core (.NET 10). See `AmpsBackend/CLAUDE.md`.
- **AmpsMobile/**: mobile app, React Native / Expo (TypeScript, Expo Router). See `AmpsMobile/CLAUDE.md`.

The app reads and saves issues through the local API. Both must run together locally.

## Requirements (from the brief)
1. List maintenance issues in a table; view details of any entry.
2. Filter issues so technicians can narrow the list.
3. Create, view, update and delete issues (e.g. log a damaged connector on site, update it once repaired).

## Delivery
- Submitted as a **GitHub link** together with the **total time spent**, which is tracked throughout.
- Demoed at an onsite interview, including a walkthrough of the technical decisions.

## Scope decision: beyond the brief, on purpose
The role asks for ownership and sound decisions, so the project deliberately goes further than the four CRUD endpoints and a basic app: a feature-based structure on both sides (mobile `src/features/` with each feature owning its service; backend feature folders such as `Issues/` and `Users/`), a mobile design system (amps-ui) wrapping every UI library, a generated API client, tests and lint-enforced conventions, and planned extensions such as authentication.

Rules for doing that well:
1. **Core first.** The three required features (list/details, filtering, full CRUD) must be complete, polished and tested before any extension starts. An extension never ships half-working: it's either finished, or a placeholder as rule 5 describes.
2. **Every extension has a reason** that can be stated in one sentence at the demo. Record it in the README's "Decisions & trade-offs".
3. **"Clone and run" must keep working.** Extensions can't make local setup harder for reviewers (e.g. auth needs seeded demo credentials in the README).
4. **Track time per area** (core vs. extensions), so the total time reported is honest and explainable.
5. **Placeholders for discussion are allowed.** This is a demo app for an interview, so planned features may appear in the app, clearly marked "under construction", to discuss at the interview (e.g. the Map tab and the extra New issue methods). A placeholder does nothing and never blocks a core flow.

Prefer clear, explainable designs over cleverness. A reviewer must be able to clone the repo and run both parts by following the README.

## Working rules
- Ask before editing code. Don't change code outside the stated task; mention improvements instead of applying them.
- **Never commit or push without explicit approval.** Show the file list and the proposed commit message first.
- Keep `README.md` (root) current: prerequisites, how to run both apps, how the app finds the API, decisions & trade-offs, time spent.
- Don't commit build output, `node_modules/`, generated native folders (`AmpsMobile/ios`, `AmpsMobile/android`), local databases or `.env` files.

## Code comments: minimal
The code explains *what* it does through names, types and small functions. Comments are the exception.
- **Default: no comment.** If code needs a comment to be understood, first try a clearer name, a smaller function or a named constant.
- **Comment only the *why*, when it isn't obvious from the code:** a workaround, a platform quirk, a security or business constraint, or a deliberate choice that looks wrong at first sight. Keep it to one or two lines.
- **No doc comments (JSDoc / XML docs) on self-explanatory code.** Only add one when it states something the signature can't, such as units, a format (e.g. "ISO 8601 UTC"), or a side effect.
- **Never:** comments that restate the code, commented-out code, section dividers, change notes ("added X", "fixed Y"), or comments addressed to the reviewer.
- **`TODO` only with a concrete reason and exit condition** (e.g. `// TODO: replace the demo AuthApi once the backend has auth endpoints.`).
- Tests follow the same rule: the test name says what's being checked, so the body rarely needs comments.

## Running locally
```bash
# API (http://localhost:8080) and its database, in Docker
docker compose up -d --build

# or the API from source, with only the database in Docker
docker compose up -d db
cd AmpsBackend && dotnet run --project src/Maintenance --launch-profile http

# Mobile app
cd AmpsMobile && npm install && npm run ios   # or: npm run android
```

Device networking: an Android emulator reaches the host at `10.0.2.2`, and a physical phone needs the host's LAN IP. The API must listen on more than `localhost` for a phone to reach it.
