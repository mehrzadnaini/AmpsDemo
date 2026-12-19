import { fireEvent, render, screen } from "@testing-library/react-native";

import { BaseSwitch } from "../base-switch";

describe("BaseSwitch", () => {
  it("shows its label and current value", async () => {
    await render(<BaseSwitch label="Dark mode" value onValueChange={jest.fn()} />);

    expect(screen.getByRole("switch", { name: "Dark mode" })).toBeChecked();
  });

  it("reports the new value when toggled", async () => {
    const onValueChange = jest.fn();
    await render(<BaseSwitch label="Dark mode" value={false} onValueChange={onValueChange} />);

    await fireEvent.press(screen.getByRole("switch", { name: "Dark mode" }));

    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  it("can be disabled", async () => {
    const onValueChange = jest.fn();
    await render(<BaseSwitch label="Dark mode" value={false} onValueChange={onValueChange} disabled />);

    await fireEvent.press(screen.getByRole("switch", { name: "Dark mode" }));

    expect(screen.getByRole("switch", { name: "Dark mode" })).toBeDisabled();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("gives the native host the app's colour scheme", async () => {
    await render(<BaseSwitch label="Dark mode" value={false} onValueChange={jest.fn()} />);

    expect(screen.getByTestId("expo-ui-host")).toHaveProp("accessibilityHint", "light");
  });
});
