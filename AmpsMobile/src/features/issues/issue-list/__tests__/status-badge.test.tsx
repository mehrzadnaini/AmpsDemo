import { render, screen } from "@testing-library/react-native";

import { COLORS } from "@amps-ui";

import { StatusBadge } from "../status-badge";

describe("StatusBadge", () => {
  it.each([
    ["Open", "Open", COLORS.light.onInfoSoft],
    ["InProgress", "In progress", COLORS.light.onWarningSoft],
    ["Resolved", "Resolved", COLORS.light.onSuccessSoft],
    ["Canceled", "Canceled", COLORS.light.textMuted],
  ] as const)("shows %s as an outlined badge with its label in its tone", async (status, label, color) => {
    await render(<StatusBadge status={status} />);

    expect(screen.getByText(label)).toHaveStyle({ color });
  });
});
