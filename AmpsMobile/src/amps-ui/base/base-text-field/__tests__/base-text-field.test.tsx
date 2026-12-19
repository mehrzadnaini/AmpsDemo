import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { COLORS, MIN_TOUCH_SIZE } from "../../../theme";
import { BaseTextField, type BaseTextFieldRef } from "../base-text-field";

describe("BaseTextField", () => {
  it("shows its label and is reachable by that label", async () => {
    await render(<BaseTextField label="Email" />);

    expect(screen.getByText("Email")).toBeOnTheScreen();
    expect(screen.getByLabelText("Email")).toBeOnTheScreen();
  });

  it("reports typed text through onChangeText", async () => {
    const onChangeText = jest.fn();
    await render(<BaseTextField label="Email" onChangeText={onChangeText} />);

    await fireEvent.changeText(screen.getByLabelText("Email"), "sam@example.com");

    expect(onChangeText).toHaveBeenCalledWith("sam@example.com");
  });

  it("uses theme colors and the minimum touch height", async () => {
    await render(<BaseTextField label="Email" />);

    expect(screen.getByLabelText("Email")).toHaveStyle({
      minHeight: MIN_TOUCH_SIZE,
      color: COLORS.light.text,
      borderColor: COLORS.light.border,
    });
  });

  it("shows an error as an alert and highlights the border", async () => {
    await render(<BaseTextField label="Password" error="Password is required" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Password is required");
    expect(screen.getByLabelText("Password")).toHaveStyle({ borderColor: COLORS.light.danger });
  });

  it("shows no error message without an error", async () => {
    await render(<BaseTextField label="Password" />);

    expect(screen.queryByRole("alert")).not.toBeOnTheScreen();
  });

  it("marks itself disabled when not editable", async () => {
    await render(<BaseTextField label="Email" editable={false} />);

    expect(screen.getByLabelText("Email")).toBeDisabled();
  });

  it("forwards TextInput props such as secureTextEntry", async () => {
    await render(<BaseTextField label="Password" secureTextEntry />);

    expect(screen.getByLabelText("Password")).toHaveProp("secureTextEntry", true);
  });

  it("forwards its ref to the input so screens can move focus", async () => {
    const ref = createRef<BaseTextFieldRef>();

    await render(<BaseTextField ref={ref} label="Password" />);

    expect(ref.current?.focus).toEqual(expect.any(Function));
  });
});
