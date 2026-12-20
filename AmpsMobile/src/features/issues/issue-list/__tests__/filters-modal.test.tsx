import { fireEvent, render, screen } from "@testing-library/react-native";

import type { Station } from "@features/stations";

import { FiltersModal, type ModalFilters } from "../filters-modal";

const STATIONS: Station[] = [
  { id: 1, code: "STO-001", name: "T-Centralen", city: "Stockholm", isActive: true },
  { id: 3, code: "STO-003", name: "Stureplan", city: "Stockholm", isActive: true },
  { id: 9, code: "OSL-001", name: "Oslo S", city: "Oslo", isActive: true },
];

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

async function renderModal(filters: ModalFilters = {}, stations: Station[] = STATIONS) {
  const onApply = jest.fn();
  const onClose = jest.fn();
  await render(<FiltersModal visible filters={filters} stations={stations} onApply={onApply} onClose={onClose} />);
  return { onApply, onClose };
}

const press = (name: string) => fireEvent.press(screen.getByRole("button", { name }));

describe("FiltersModal", () => {
  it("offers every status, severity, category and source", async () => {
    await renderModal();

    for (const label of ["In progress", "Critical", "Physical damage", "Customer complaint", "Auto-detected"]) {
      expect(screen.getByRole("button", { name: label })).toBeOnTheScreen();
    }
  });

  it("starts from the applied filters", async () => {
    await renderModal({ status: "Resolved", severity: "High" });

    expect(screen.getByRole("button", { name: "Resolved" })).toBeSelected();
    expect(screen.getByRole("button", { name: "High" })).toBeSelected();
    expect(screen.getByRole("button", { name: "Any category" })).toBeSelected();
  });

  it("applies the chosen filters together", async () => {
    const { onApply } = await renderModal();

    await press("Open");
    await press("Critical");
    await press("Cable");
    await press("Inspection");
    await press("Apply");

    expect(onApply).toHaveBeenCalledWith({ status: "Open", severity: "Critical", category: "Cable", source: "Inspection" });
  });

  it("clears one filter with Any and all of them with Reset", async () => {
    const { onApply } = await renderModal({ status: "Open", severity: "Low" });

    await press("Any status");
    expect(screen.getByRole("button", { name: "Open" })).not.toBeSelected();
    await press("Reset");
    await press("Apply");

    expect(onApply).toHaveBeenCalledWith({});
  });

  it("closes without applying", async () => {
    const { onApply, onClose } = await renderModal();

    await press("Open");
    await press("Close");

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onApply).not.toHaveBeenCalled();
  });

  it("offers every city and, until one is chosen, every station", async () => {
    await renderModal();

    for (const label of ["Malmö", "Copenhagen", "T-Centralen", "Stureplan", "Oslo S"]) {
      expect(screen.getByRole("button", { name: label })).toBeOnTheScreen();
    }
  });

  it("narrows the stations to the chosen city and applies both", async () => {
    const { onApply } = await renderModal();

    await press("Oslo");
    expect(screen.queryByRole("button", { name: "T-Centralen" })).not.toBeOnTheScreen();
    await press("Oslo S");
    await press("Apply");

    expect(onApply).toHaveBeenCalledWith({ city: "Oslo", stationId: 9 });
  });

  it("drops a station that isn't in the newly chosen city, and keeps one that is", async () => {
    const { onApply } = await renderModal({ stationId: 3 });

    await press("Stockholm");
    expect(screen.getByRole("button", { name: "Stureplan" })).toBeSelected();
    await press("Oslo");
    await press("Apply");

    expect(onApply).toHaveBeenCalledWith({ city: "Oslo", stationId: undefined });
  });

  it("leaves out the station section while there are no stations", async () => {
    await renderModal({}, []);

    expect(screen.queryByRole("radiogroup", { name: "Station" })).not.toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Any city" })).toBeOnTheScreen();
  });
});
