import { render, screen } from "@testing-library/react-native";

import { MapScreen } from "../map-screen";

describe("MapScreen", () => {
  it("says the map is under construction", async () => {
    await render(<MapScreen />);

    expect(screen.getByText("Map")).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Map, under construction\./)).toBeOnTheScreen();
  });
});
