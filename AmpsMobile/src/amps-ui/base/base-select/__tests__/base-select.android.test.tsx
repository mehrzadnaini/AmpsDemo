import { fireEvent, render, screen } from "@testing-library/react-native";

import { BaseSelect } from "../base-select.android";

const OPTIONS = [
  { value: 8, label: "Hyllie" },
  { value: 9, label: "Oslo S" },
];

const field = () => screen.getByRole("combobox", { name: "Station" });

describe("BaseSelect on Android", () => {
  it("shows the placeholder until something is chosen", async () => {
    await render(<BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={undefined} onChange={jest.fn()} />);

    expect(field()).toHaveTextContent("Choose a station");
    expect(screen.getByText("Station")).toBeOnTheScreen();
  });

  it("shows the chosen option's label in the field", async () => {
    await render(<BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={9} onChange={jest.fn()} />);

    expect(field()).toHaveAccessibilityValue({ text: "Oslo S" });
  });

  it("opens the menu, reports the chosen value and closes again", async () => {
    const onChange = jest.fn();
    await render(<BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={9} onChange={onChange} />);

    await fireEvent.press(field());
    expect(screen.getByRole("menuitem", { name: "Oslo S" })).toBeSelected();
    await fireEvent.press(screen.getByRole("menuitem", { name: "Hyllie" }));

    expect(onChange).toHaveBeenCalledWith(8);
    expect(screen.queryByRole("menu")).not.toBeOnTheScreen();
  });

  it("marks the field and shows the message on an error", async () => {
    await render(
      <BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={undefined} onChange={jest.fn()} error="Choose a station." />,
    );

    expect(field()).toHaveProp("accessibilityHint", "error");
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a station.");
  });

  it("doesn't open while disabled", async () => {
    await render(
      <BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={undefined} onChange={jest.fn()} disabled />,
    );

    await fireEvent.press(field());

    expect(field()).toBeDisabled();
    expect(screen.queryByRole("menu")).not.toBeOnTheScreen();
  });

  it("offers the placeholder as a first option that clears the choice, with onClear", async () => {
    const onChange = jest.fn();
    const onClear = jest.fn();
    await render(<BaseSelect label="Station" placeholder="Any station" options={OPTIONS} value={9} onChange={onChange} onClear={onClear} />);

    await fireEvent.press(field());
    expect(screen.getAllByRole("menuitem")[0]).toHaveTextContent("Any station");
    await fireEvent.press(screen.getByRole("menuitem", { name: "Any station" }));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("has no clearing option without onClear", async () => {
    await render(<BaseSelect label="Station" placeholder="Choose a station" options={OPTIONS} value={9} onChange={jest.fn()} />);

    await fireEvent.press(field());

    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
  });
});
