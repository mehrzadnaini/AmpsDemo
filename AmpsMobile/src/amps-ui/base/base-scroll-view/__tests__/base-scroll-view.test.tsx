import { render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { COLORS, SPACING } from "../../../theme";

import { BaseText } from "../../base-text";
import { BaseScrollView } from "../base-scroll-view";

function contentStyleOf(testID: string) {
  return StyleSheet.flatten(screen.getByTestId(testID).props.contentContainerStyle);
}

describe("BaseScrollView", () => {
  it("renders its children", async () => {
    await render(
      <BaseScrollView>
        <BaseText>Station 12</BaseText>
      </BaseScrollView>,
    );

    expect(screen.getByText("Station 12")).toBeOnTheScreen();
  });

  it("keeps taps working while the keyboard is open", async () => {
    await render(<BaseScrollView testID="scroll" />);

    expect(screen.getByTestId("scroll")).toHaveProp("keyboardShouldPersistTaps", "handled");
  });

  it("keeps the focused input a small gap above the keyboard", async () => {
    await render(<BaseScrollView testID="scroll" />);

    expect(screen.getByTestId("scroll")).toHaveProp("bottomOffset", SPACING.lg);
  });

  it("applies theme background to the scroll view and spacing tokens to its content", async () => {
    await render(<BaseScrollView testID="scroll" background="surface" padding="lg" gap="sm" />);

    expect(screen.getByTestId("scroll")).toHaveStyle({ backgroundColor: COLORS.light.surface });
    expect(contentStyleOf("scroll")).toMatchObject({ flexGrow: 1, padding: SPACING.lg, gap: SPACING.sm });
  });

  it("aligns content to the top by default", async () => {
    await render(<BaseScrollView testID="scroll" />);

    expect(contentStyleOf("scroll").justifyContent).toBeUndefined();
  });

  it("centers content vertically when requested", async () => {
    await render(<BaseScrollView testID="scroll" verticalAlign="center" />);

    expect(contentStyleOf("scroll")).toMatchObject({ justifyContent: "center" });
  });

  it("lets the caller's content style win", async () => {
    await render(<BaseScrollView testID="scroll" padding="lg" contentContainerStyle={{ padding: 0 }} />);

    expect(contentStyleOf("scroll")).toMatchObject({ padding: 0 });
  });
});
