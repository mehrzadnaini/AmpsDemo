export type ColorSchemeChoice = "light" | "dark";

export type AppearanceStorage = {
  load(): Promise<ColorSchemeChoice | null>;
  save(choice: ColorSchemeChoice): Promise<void>;
};
