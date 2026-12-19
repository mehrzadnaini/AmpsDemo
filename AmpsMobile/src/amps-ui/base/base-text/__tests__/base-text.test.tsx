import { render, screen } from "@testing-library/react-native";

import { COLORS, TYPOGRAPHY } from "../../../theme";

import { BaseText } from "../base-text";

describe("BaseText", () => {
  it("renders its children", async () => {
    await render(<BaseText>Damaged connector</BaseText>);

    expect(screen.getByText("Damaged connector")).toBeOnTheScreen();
  });

  it("uses the body variant and text color by default", async () => {
    await render(<BaseText>Body</BaseText>);

    expect(screen.getByText("Body")).toHaveStyle({
      fontSize: TYPOGRAPHY.body.fontSize,
      color: COLORS.light.text,
    });
  });

  it("applies the requested variant and color", async () => {
    await render(
      <BaseText variant="caption" color="danger">
        Overdue
      </BaseText>,
    );

    expect(screen.getByText("Overdue")).toHaveStyle({
      fontSize: TYPOGRAPHY.caption.fontSize,
      color: COLORS.light.danger,
    });
  });

  it("announces titles as headings", async () => {
    await render(<BaseText variant="title">Issues</BaseText>);

    expect(screen.getByRole("header", { name: "Issues" })).toBeOnTheScreen();
  });

  it("lets the caller override the accessibility role", async () => {
    await render(
      <BaseText variant="title" accessibilityRole="text">
        Issues
      </BaseText>,
    );

    expect(screen.queryByRole("header")).not.toBeOnTheScreen();
  });

  it("merges a custom style over the variant style", async () => {
    await render(<BaseText style={{ fontSize: 40 }}>Big</BaseText>);

    expect(screen.getByText("Big")).toHaveStyle({ fontSize: 40 });
  });
});
