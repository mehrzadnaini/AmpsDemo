import { fireEvent, render, screen } from "@testing-library/react-native";

import { BaseText } from "../../base-text";
import { BasePressable } from "../base-pressable";

describe("BasePressable", () => {
  it("is a button by default and reports presses", async () => {
    const onPress = jest.fn();
    await render(
      <BasePressable accessibilityLabel="Open issue" onPress={onPress}>
        <BaseText>Damaged connector</BaseText>
      </BasePressable>,
    );

    await fireEvent.press(screen.getByRole("button", { name: "Open issue" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("takes another role", async () => {
    await render(<BasePressable accessibilityRole="link" accessibilityLabel="Help" onPress={jest.fn()} />);

    expect(screen.getByRole("link", { name: "Help" })).toBeOnTheScreen();
  });

  it("ignores presses and says so while disabled", async () => {
    const onPress = jest.fn();
    await render(<BasePressable accessibilityLabel="Open issue" onPress={onPress} disabled />);

    await fireEvent.press(screen.getByRole("button", { name: "Open issue" }));

    expect(screen.getByRole("button", { name: "Open issue" })).toBeDisabled();
    expect(onPress).not.toHaveBeenCalled();
  });

  it("applies the caller's style", async () => {
    await render(<BasePressable accessibilityLabel="Open issue" style={{ marginTop: 8 }} />);

    expect(screen.getByRole("button", { name: "Open issue" })).toHaveStyle({ marginTop: 8 });
  });

  it("keeps the caller's accessibility state alongside disabled", async () => {
    await render(<BasePressable accessibilityLabel="History" accessibilityState={{ expanded: true }} disabled />);

    expect(screen.getByRole("button", { name: "History" })).toBeExpanded();
    expect(screen.getByRole("button", { name: "History" })).toBeDisabled();
  });
});
