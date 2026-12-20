export type BaseSelectValue = string | number;

export type BaseSelectOption<T extends BaseSelectValue> = { value: T; label: string };

export type BaseSelectProps<T extends BaseSelectValue> = {
  label: string;
  /** Shown while nothing is chosen. */
  placeholder: string;
  options: readonly BaseSelectOption<T>[];
  value: T | undefined;
  onChange(value: T): void;
  /** Keeps the placeholder in the list as an option that clears the choice, e.g. "Any city" in a filter. */
  onClear?(): void;
  error?: string;
  disabled?: boolean;
};
