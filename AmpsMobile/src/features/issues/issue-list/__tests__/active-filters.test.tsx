import { fireEvent, render, screen } from "@testing-library/react-native";

import type { Station } from "@features/stations";

import { ActiveFilters } from "../active-filters";

const STATIONS: Station[] = [{ id: 8, code: "MMX-001", name: "Hyllie", city: "Malmo", isActive: true }];

describe("ActiveFilters", () => {
  it("shows nothing without applied filters", async () => {
    await render(<ActiveFilters filters={{ status: undefined }} stations={[]} onRemove={jest.fn()} onClearAll={jest.fn()} />);

    expect(screen.queryByRole("button")).not.toBeOnTheScreen();
  });

  it("shows a removable chip per applied filter, with its display label", async () => {
    await render(
      <ActiveFilters filters={{ status: "InProgress", source: "CustomerComplaint" }} stations={[]} onRemove={jest.fn()} onClearAll={jest.fn()} />,
    );

    expect(screen.getByRole("button", { name: "Remove status filter: In progress" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Remove source filter: Customer complaint" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Clear all filters" })).toBeOnTheScreen();
  });

  it("removes one filter, or clears them all", async () => {
    const onRemove = jest.fn();
    const onClearAll = jest.fn();
    await render(<ActiveFilters filters={{ severity: "High", category: "Cable" }} stations={[]} onRemove={onRemove} onClearAll={onClearAll} />);

    await fireEvent.press(screen.getByRole("button", { name: "Remove severity filter: High" }));
    await fireEvent.press(screen.getByRole("button", { name: "Clear all filters" }));

    expect(onRemove).toHaveBeenCalledWith("severity");
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it("names the city and the station by their display labels", async () => {
    const onRemove = jest.fn();
    await render(<ActiveFilters filters={{ city: "Malmo", stationId: 8 }} stations={STATIONS} onRemove={onRemove} onClearAll={jest.fn()} />);

    expect(screen.getByRole("button", { name: "Remove city filter: Malmö" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Remove station filter: Hyllie" }));

    expect(onRemove).toHaveBeenCalledWith("stationId");
  });

  it("falls back to the station id while the stations aren't loaded", async () => {
    await render(<ActiveFilters filters={{ stationId: 8 }} stations={[]} onRemove={jest.fn()} onClearAll={jest.fn()} />);

    expect(screen.getByRole("button", { name: "Remove station filter: 8" })).toBeOnTheScreen();
  });
});
