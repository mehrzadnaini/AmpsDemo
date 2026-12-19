import { render, screen } from "@testing-library/react-native";
import { processColor } from "react-native";

import { COLORS } from "../../../theme";
import { BaseImage } from "../base-image";

const source = { uri: "https://example.com/connector.png" };

describe("BaseImage", () => {
  it("is announced as an image with its alt text", async () => {
    await render(<BaseImage source={source} alt="Damaged connector" />);

    expect(screen.getByRole("image", { name: "Damaged connector" })).toBeOnTheScreen();
  });

  it("is hidden from screen readers when decorative", async () => {
    await render(<BaseImage source={source} testID="decorative" />);

    const image = screen.getByTestId("decorative", { includeHiddenElements: true });
    expect(image).not.toBeVisible();
    expect(screen.queryByRole("image")).not.toBeOnTheScreen();
  });

  // expo-image converts tintColor to a native color value before it reaches the view.
  it("applies a theme color as tint", async () => {
    await render(<BaseImage source={source} alt="Logo" tint="text" />);

    expect(screen.getByRole("image", { name: "Logo" })).toHaveProp("tintColor", processColor(COLORS.light.text));
  });

  it("has no tint by default", async () => {
    await render(<BaseImage source={source} alt="Photo" />);

    expect(screen.getByRole("image", { name: "Photo" }).props.tintColor ?? null).toBeNull();
  });

  it("defaults to cover and lets callers change contentFit", async () => {
    const { rerender } = await render(<BaseImage source={source} alt="Photo" />);
    expect(screen.getByRole("image", { name: "Photo" })).toHaveProp("contentFit", "cover");

    await rerender(<BaseImage source={source} alt="Photo" contentFit="contain" />);
    expect(screen.getByRole("image", { name: "Photo" })).toHaveProp("contentFit", "contain");
  });
});
