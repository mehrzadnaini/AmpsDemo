# Tests

## Backend
- xUnit v3
- Integration tests against a real PostgreSQL in Docker (Testcontainers)
- API tests through `WebApplicationFactory`: status codes, errors, permissions
- Run: `cd AmpsBackend && dotnet test`

## Mobile
- Jest with React Native Testing Library
- Tests next to the code, in `__tests__/` folders
- Services, hooks and screens tested as the user sees them
- Coverage: about 96% of lines (generated API client excluded)
- Run: `cd AmpsMobile && npm test`

## End-to-end
- Maestro flows on a simulator or emulator, against the real API
- Flows: list and filters, edit and discard, delete, technician permissions
- Run: `cd AmpsMobile && npm run test:e2e`
