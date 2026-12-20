import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  // Served by the backend in Development, so start it first (or point OPENAPI_URL at a saved document).
  input: process.env.OPENAPI_URL ?? "http://localhost:8080/api/v1/swagger.json",
  output: "src/api",
  plugins: [
    {
      name: "@hey-api/client-fetch",
      runtimeConfigPath: "./src/config/api-client-config",
      // The URL is set at runtime by createClientConfig; don't bake in the server the document was read from.
      baseUrl: false,
    },
  ],
});
