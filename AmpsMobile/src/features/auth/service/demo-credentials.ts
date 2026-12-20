// The accounts the backend seeds in Development (AmpsBackend Users/Data/DemoUserSeeder.cs), shown on the sign-in screen.
export const DEMO_ACCOUNTS = [
  { role: "Admin", email: "admin1@amps.dev", password: "admin1" },
  { role: "Technician", email: "technician1@amps.dev", password: "technician1" },
] as const;
