import { fireEvent, render, screen } from "@testing-library/react-native";

import { BaseChip } from "../base-chip";

describe("BaseChip", () => {
  it("renders an accessible button labelled with its label", async () => {
    await render(<BaseChip label="Open" />);

    expect(screen.getByRole("button", { name: "Open" })).toBeOnTheScreen();
  });

  it("reports whether it's selected", async () => {
    await render(
      <>
        <BaseChip label="Open" selected />
        <BaseChip label="Resolved" />
      </>,
    );

    expect(screen.getByRole("button", { name: "Open" })).toBeSelected();
    expect(screen.getByRole("button", { name: "Resolved" })).not.toBeSelected();
  });

  it("calls onPress when pressed, but not when disabled", async () => {
    const onPress = jest.fn();
    await render(
      <>
        <BaseChip label="Open" onPress={onPress} />
        <BaseChip label="Resolved" onPress={onPress} disabled />
      </>,
    );

    await fireEvent.press(screen.getByRole("button", { name: "Open" }));
    await fireEvent.press(screen.getByRole("button", { name: "Resolved" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("becomes a remove action with onRemove", async () => {
    const onPress = jest.fn();
    const onRemove = jest.fn();
    await render(<BaseChip label="Open" onPress={onPress} onRemove={onRemove} />);

    expect(screen.getByText("Open  ×")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Remove Open" }));

    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
  });
});
