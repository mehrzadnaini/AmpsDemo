import { render, screen } from "@testing-library/react-native";

import { COLORS } from "../../../theme";
import { BaseBadge } from "../base-badge";

describe("BaseBadge", () => {
  it("shows its label", async () => {
    await render(<BaseBadge label="High" />);

    expect(screen.getByText("High")).toBeOnTheScreen();
  });

  it.each([
    ["neutral", COLORS.light.border, COLORS.light.text],
    ["info", COLORS.light.infoSoft, COLORS.light.onInfoSoft],
    ["success", COLORS.light.successSoft, COLORS.light.onSuccessSoft],
    ["warning", COLORS.light.warningSoft, COLORS.light.onWarningSoft],
    ["danger", COLORS.light.dangerSoft, COLORS.light.onDangerSoft],
  ] as const)("uses the %s tone's colours", async (tone, background, text) => {
    await render(<BaseBadge label="High" tone={tone} testID="badge" />);

    expect(screen.getByTestId("badge")).toHaveStyle({ backgroundColor: background });
    expect(screen.getByText("High")).toHaveStyle({ color: text });
  });

  it.each([
    ["neutral", COLORS.light.textMuted],
    ["success", COLORS.light.onSuccessSoft],
    ["danger", COLORS.light.onDangerSoft],
  ] as const)("draws a %s outline badge with its border and text in the tone's colour, unfilled", async (tone, color) => {
    await render(<BaseBadge label="Open" tone={tone} variant="outline" testID="badge" />);

    const badge = screen.getByTestId("badge");
    expect(badge).toHaveStyle({ borderWidth: 1, borderColor: color });
    expect(badge).not.toHaveStyle({ backgroundColor: expect.any(String) });
    expect(screen.getByText("Open")).toHaveStyle({ color });
  });

  it("uses a smaller label for the small size", async () => {
    await render(<BaseBadge label="High" size="sm" />);

    expect(screen.getByText("High")).toHaveStyle({ fontSize: 11 });
  });

  it("draws a dot badge as a dot in the tone's colour beside the label in the normal text colour, unfilled", async () => {
    await render(<BaseBadge label="Critical" tone="danger" variant="dot" testID="badge" />);

    const badge = screen.getByTestId("badge");
    expect(badge).not.toHaveStyle({ backgroundColor: expect.any(String) });
    expect(badge).not.toHaveStyle({ borderWidth: expect.any(Number) });
    expect(badge.children[0]).toHaveStyle({ backgroundColor: COLORS.light.onDangerSoft });
    expect(screen.getByText("Critical")).toHaveStyle({ color: COLORS.light.text });
  });
});
