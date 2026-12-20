import { fireEvent, render, screen } from "@testing-library/react-native";

import { COLORS, RADIUS, SEPARATOR_WIDTH } from "../../../theme";
import { BaseText } from "../../base-text";
import { BaseCollapsible } from "../base-collapsible";

describe("BaseCollapsible", () => {
  it("starts closed, showing only its header", async () => {
    await render(
      <BaseCollapsible title="History" summary="5 events">
        <BaseText>Logged</BaseText>
      </BaseCollapsible>,
    );

    expect(screen.getByRole("button", { name: "History, 5 events" })).toBeCollapsed();
    expect(screen.queryByText("Logged")).not.toBeOnTheScreen();
  });

  it("opens and closes when its header is pressed", async () => {
    await render(
      <BaseCollapsible title="History">
        <BaseText>Logged</BaseText>
      </BaseCollapsible>,
    );
    const header = screen.getByRole("button", { name: "History" });

    await fireEvent.press(header);
    expect(screen.getByText("Logged")).toBeOnTheScreen();
    expect(header).toBeExpanded();

    await fireEvent.press(header);
    expect(screen.queryByText("Logged")).not.toBeOnTheScreen();
  });

  it("can start open", async () => {
    await render(
      <BaseCollapsible title="History" initiallyOpen>
        <BaseText>Logged</BaseText>
      </BaseCollapsible>,
    );

    expect(screen.getByText("Logged")).toBeOnTheScreen();
  });

  it("draws a card with a line above the content only when bordered", async () => {
    await render(
      <BaseCollapsible title="History" bordered initiallyOpen>
        <BaseText>Logged</BaseText>
      </BaseCollapsible>,
    );

    expect(screen.getByRole("button", { name: "History" }).parent).toHaveStyle({
      borderWidth: SEPARATOR_WIDTH,
      borderRadius: RADIUS.md,
      borderColor: COLORS.light.separator,
    });
    expect(screen.getByText("Logged").parent).toHaveStyle({ borderTopWidth: SEPARATOR_WIDTH });
  });

  it("draws no card by default", async () => {
    await render(
      <BaseCollapsible title="History" initiallyOpen>
        <BaseText>Logged</BaseText>
      </BaseCollapsible>,
    );

    expect(screen.getByRole("button", { name: "History" }).parent).not.toHaveStyle({ borderWidth: SEPARATOR_WIDTH });
  });
});
