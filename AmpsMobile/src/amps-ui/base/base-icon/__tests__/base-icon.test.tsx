import { render, screen } from "@testing-library/react-native";

import { COLORS } from "../../../theme";
import { BaseIcon } from "../base-icon";

const CHEVRON = { ios: "chevron.right", android: "chevron_right" } as const;

describe("BaseIcon", () => {
  it("passes both platform names, the size and the theme colour to the native symbol", async () => {
    await render(<BaseIcon testID="icon" name={CHEVRON} size={16} color="textMuted" />);

    const icon = screen.getByTestId("icon", { includeHiddenElements: true });
    expect(icon).toHaveProp("name", CHEVRON);
    expect(icon).toHaveProp("size", 16);
    expect(icon).toHaveProp("tintColor", COLORS.light.textMuted);
  });

  it("is hidden from screen readers without a label", async () => {
    await render(<BaseIcon testID="icon" name={CHEVRON} />);

    expect(screen.queryByTestId("icon")).not.toBeOnTheScreen();
    const icon = screen.getByTestId("icon", { includeHiddenElements: true });
    expect(icon).toHaveProp("accessible", false);
    expect(icon).toHaveProp("importantForAccessibility", "no-hide-descendants");
  });

  it("is announced as an image with its label", async () => {
    await render(<BaseIcon name={CHEVRON} accessibilityLabel="Open details" />);

    expect(screen.getByRole("image", { name: "Open details" })).toBeOnTheScreen();
  });
});
