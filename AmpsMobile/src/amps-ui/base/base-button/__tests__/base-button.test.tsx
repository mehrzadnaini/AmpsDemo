import { fireEvent, render, screen } from "@testing-library/react-native";

import { COLORS, MIN_TOUCH_SIZE } from "../../../theme";

import { BaseButton } from "../base-button";

describe("BaseButton", () => {
  it("renders an accessible button labelled with its title", async () => {
    await render(<BaseButton title="Save" />);

    expect(screen.getByRole("button", { name: "Save" })).toBeOnTheScreen();
    expect(screen.getByText("Save")).toBeOnTheScreen();
  });

  it("calls onPress when pressed", async () => {
    const onPress = jest.fn();
    await render(<BaseButton title="Save" onPress={onPress} />);

    await fireEvent.press(screen.getByRole("button", { name: "Save" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does not call onPress when disabled", async () => {
    const onPress = jest.fn();
    await render(<BaseButton title="Save" onPress={onPress} disabled />);

    const button = screen.getByRole("button", { name: "Save" });
    await fireEvent.press(button);

    expect(button).toBeDisabled();
    expect(onPress).not.toHaveBeenCalled();
  });

  it("shows a spinner, marks itself busy and blocks presses while loading", async () => {
    const onPress = jest.fn();
    await render(<BaseButton title="Save" onPress={onPress} loading />);

    const button = screen.getByRole("button", { name: "Save" });
    await fireEvent.press(button);

    expect(button).toBeBusy();
    expect(button).toBeDisabled();
    expect(screen.queryByText("Save")).not.toBeOnTheScreen();
    expect(onPress).not.toHaveBeenCalled();
  });

  it("meets the minimum touch size", async () => {
    await render(<BaseButton title="OK" />);

    expect(screen.getByRole("button", { name: "OK" })).toHaveStyle({
      minHeight: MIN_TOUCH_SIZE,
      minWidth: MIN_TOUCH_SIZE,
    });
  });

  it.each([
    ["primary", COLORS.light.primary],
    ["danger", COLORS.light.danger],
  ] as const)("uses the theme color for the %s variant", async (variant, color) => {
    await render(<BaseButton title="Go" variant={variant} />);

    expect(screen.getByRole("button", { name: "Go" })).toHaveStyle({ backgroundColor: color });
  });

  it("uses a custom accessibility label when given", async () => {
    await render(<BaseButton title="Delete" accessibilityLabel="Delete issue 42" />);

    expect(screen.getByRole("button", { name: "Delete issue 42" })).toBeOnTheScreen();
  });

  it("shows an icon before the title, in the title's colour", async () => {
    await render(<BaseButton title="Filters" variant="secondary" icon={{ ios: "line.3.horizontal.decrease", android: "filter_list" }} />);

    const icon = screen.getByTestId("base-button-icon", { includeHiddenElements: true });
    expect(icon).toHaveProp("name", { ios: "line.3.horizontal.decrease", android: "filter_list" });
    expect(icon).toHaveProp("tintColor", COLORS.light.text);
    expect(screen.getByRole("button", { name: "Filters" })).toBeOnTheScreen();
  });
});
