import { fireEvent, render, screen } from "@testing-library/react-native";

import { COLORS } from "../../../theme";
import { BaseSelect } from "../base-select";

const OPTIONS = [
  { value: 8, label: "Hyllie" },
  { value: 9, label: "Oslo S" },
];

const field = () => screen.getByRole("combobox", { name: "Station" });

describe("BaseSelect on iOS", () => {
  it("shows the placeholder until something is chosen, with no placeholder option", async () => {
    await render(<BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={undefined} onChange={jest.fn()} />);

    expect(field()).toHaveAccessibilityValue({ text: "Choose a station" });
    expect(screen.getByText("Station")).toBeOnTheScreen();
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
  });

  it("shows the chosen option and marks it in the menu", async () => {
    await render(<BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={9} onChange={jest.fn()} />);

    expect(field()).toHaveAccessibilityValue({ text: "Oslo S" });
    expect(screen.getByRole("menuitem", { name: "Oslo S" })).toBeSelected();
    expect(screen.getByRole("menuitem", { name: "Hyllie" })).not.toBeSelected();
  });

  it("falls back to the placeholder when the value isn't one of the options", async () => {
    await render(<BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={1} onChange={jest.fn()} />);

    expect(field()).toHaveAccessibilityValue({ text: "Choose a station" });
  });

  it("reports the chosen option's value", async () => {
    const onChange = jest.fn();
    await render(<BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={undefined} onChange={onChange} />);

    await fireEvent.press(screen.getByRole("menuitem", { name: "Hyllie" }));

    expect(onChange).toHaveBeenCalledWith(8);
  });

  it("keeps the placeholder as an option that clears the choice, with onClear", async () => {
    const onChange = jest.fn();
    const onClear = jest.fn();
    await render(<BaseSelect label="City" placeholder="Any city" options={OPTIONS} value={9} onChange={onChange} onClear={onClear} />);

    await fireEvent.press(screen.getByRole("menuitem", { name: "Any city" }));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("shows an error and draws the border in the danger colour", async () => {
    await render(
      <BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={undefined} onChange={jest.fn()} error="Choose a station." />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Choose a station.");
    expect(screen.getByTestId("select-field")).toHaveProp("accessibilityHint", JSON.stringify({ strokeBorder: COLORS.light.danger }));
  });

  it("can be disabled", async () => {
    const onChange = jest.fn();
    await render(
      <BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={undefined} onChange={onChange} disabled />,
    );

    await fireEvent.press(screen.getByRole("menuitem", { name: "Hyllie" }));

    expect(field()).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("gives the native host the app's colour scheme", async () => {
    await render(<BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={undefined} onChange={jest.fn()} />);

    expect(screen.getByTestId("expo-ui-host")).toHaveProp("accessibilityHint", "light");
  });
});
