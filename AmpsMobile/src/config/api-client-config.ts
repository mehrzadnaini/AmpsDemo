import { API_URL } from "./api-url";

// Called by the generated client (openapi-ts.config.ts `runtimeConfigPath`) before it's created,
// so no request can go out without the base URL.
export const createClientConfig = <T extends object>(config?: T) => ({
  ...config,
  baseUrl: API_URL,
});
