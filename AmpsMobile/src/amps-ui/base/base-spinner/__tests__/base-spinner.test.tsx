import { render, screen } from "@testing-library/react-native";

import { COLORS } from "../../../theme";
import { BaseSpinner } from "../base-spinner";

describe("BaseSpinner", () => {
  it("is announced with its label", async () => {
    await render(<BaseSpinner accessibilityLabel="Loading issues" />);

    expect(screen.getByLabelText("Loading issues")).toBeOnTheScreen();
  });

  it("uses the muted text colour by default, or the theme colour it's given", async () => {
    await render(
      <>
        <BaseSpinner accessibilityLabel="Default" />
        <BaseSpinner accessibilityLabel="On primary" color="onPrimary" />
      </>,
    );

    expect(screen.getByLabelText("Default")).toHaveProp("color", COLORS.light.textMuted);
    expect(screen.getByLabelText("On primary")).toHaveProp("color", COLORS.light.onPrimary);
  });
});
