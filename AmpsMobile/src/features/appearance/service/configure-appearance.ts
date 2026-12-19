import { createAppearanceService, type AppearanceService, type AppearanceServiceDeps } from "./appearance-service";

let activeService: AppearanceService | null = null;

/** Replaces the app's appearance service and applies the saved colour scheme, if any. Call once at startup; tests call it with fakes. */
export function configureAppearance(deps: AppearanceServiceDeps): AppearanceService {
  const service = createAppearanceService(deps);
  activeService = service;
  void service.restore();
  return service;
}

export function getAppearanceService(): AppearanceService {
  if (activeService === null) {
    throw new Error("Call configureAppearance() at startup before using useAppearance().");
  }
  return activeService;
}
