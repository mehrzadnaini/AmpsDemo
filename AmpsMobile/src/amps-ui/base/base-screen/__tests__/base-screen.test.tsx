import { render, screen } from "@testing-library/react-native";

import { COLORS, SEPARATOR_WIDTH } from "../../../theme";
import { BaseText } from "../../base-text";
import { BaseScreen } from "../base-screen";

describe("BaseScreen", () => {
  it("renders its content on the theme background", async () => {
    await render(
      <BaseScreen testID="screen">
        <BaseText>Issues</BaseText>
      </BaseScreen>,
    );

    expect(screen.getByText("Issues")).toBeOnTheScreen();
    expect(screen.getByTestId("screen")).toHaveStyle({ flex: 1, backgroundColor: COLORS.light.background });
  });

  it("keeps clear of the status bar and the tab bar", async () => {
    await render(<BaseScreen testID="screen" />);

    expect(screen.getByTestId("screen")).toHaveProp("edges", { top: true, bottom: true });
  });

  it("can use the surface background", async () => {
    await render(<BaseScreen testID="screen" background="surface" />);

    expect(screen.getByTestId("screen")).toHaveStyle({ backgroundColor: COLORS.light.surface });
  });

  it("draws a separator line along the bottom of its content only when asked", async () => {
    await render(
      <>
        <BaseScreen testID="plain" />
        <BaseScreen testID="bordered" bottomBorder />
      </>,
    );

    const [plain, bordered] = screen.getAllByTestId("base-screen-content");
    expect(plain).not.toHaveStyle({ borderBottomWidth: expect.any(Number) });
    expect(bordered).toHaveStyle({ borderBottomWidth: SEPARATOR_WIDTH, borderColor: COLORS.light.separator });
  });
});
