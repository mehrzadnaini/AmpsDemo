import { render, screen } from "@testing-library/react-native";

import { COLORS } from "@amps-ui";

import { SeverityBadge } from "../severity-badge";

describe("SeverityBadge", () => {
  it.each([
    ["Low", "Low", COLORS.light.text],
    ["Medium", "Medium", COLORS.light.onInfoSoft],
    ["High", "High", COLORS.light.onWarningSoft],
    ["Critical", "Critical", COLORS.light.onDangerSoft],
  ] as const)("shows %s severity as its label in its tone", async (severity, label, color) => {
    await render(<SeverityBadge severity={severity} />);

    expect(screen.getByText(label)).toHaveStyle({ color });
  });
});
