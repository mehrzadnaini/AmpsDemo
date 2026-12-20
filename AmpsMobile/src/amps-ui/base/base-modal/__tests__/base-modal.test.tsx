import { fireEvent, render, screen } from "@testing-library/react-native";

import { BaseText } from "../../base-text";
import { BaseModal } from "../base-modal";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

describe("BaseModal", () => {
  it("shows its title, content and footer while visible", async () => {
    await render(
      <BaseModal visible title="Filters" onClose={jest.fn()} footer={<BaseText>Footer</BaseText>}>
        <BaseText>Content</BaseText>
      </BaseModal>,
    );

    expect(screen.getByRole("header", { name: "Filters" })).toBeOnTheScreen();
    expect(screen.getByText("Content")).toBeOnTheScreen();
    expect(screen.getByText("Footer")).toBeOnTheScreen();
  });

  it("shows nothing while hidden", async () => {
    await render(
      <BaseModal visible={false} title="Filters" onClose={jest.fn()}>
        <BaseText>Content</BaseText>
      </BaseModal>,
    );

    expect(screen.queryByText("Content")).not.toBeOnTheScreen();
  });

  it("calls onClose from the close button", async () => {
    const onClose = jest.fn();
    await render(
      <BaseModal visible title="Filters" onClose={onClose}>
        <BaseText>Content</BaseText>
      </BaseModal>,
    );

    await fireEvent.press(screen.getByRole("button", { name: "Close" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
