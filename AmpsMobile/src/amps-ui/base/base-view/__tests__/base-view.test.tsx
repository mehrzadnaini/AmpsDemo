import { act, render, screen } from "@testing-library/react-native";
import { Keyboard, type KeyboardEventName } from "react-native";

import { COLORS, SPACING } from "../../../theme";

import { BaseText } from "../../base-text";
import { BaseView } from "../base-view";

describe("BaseView", () => {
  it("renders its children", async () => {
    await render(
      <BaseView>
        <BaseText>Station 12</BaseText>
      </BaseView>,
    );

    expect(screen.getByText("Station 12")).toBeOnTheScreen();
  });

  it("is transparent with no spacing by default", async () => {
    await render(<BaseView testID="view" />);

    const view = screen.getByTestId("view");
    expect(view).not.toHaveStyle({ backgroundColor: COLORS.light.background });
    expect(view).not.toHaveStyle({ flexDirection: "row" });
  });

  it("applies theme background, padding and gap tokens", async () => {
    await render(<BaseView testID="view" background="surface" padding="lg" gap="sm" />);

    expect(screen.getByTestId("view")).toHaveStyle({
      backgroundColor: COLORS.light.surface,
      padding: SPACING.lg,
      gap: SPACING.sm,
    });
  });

  it("lays children out in a row when requested", async () => {
    await render(<BaseView testID="view" row />);

    expect(screen.getByTestId("view")).toHaveStyle({ flexDirection: "row" });
  });

  it("forwards other View props", async () => {
    await render(<BaseView accessibilityLabel="Issue card" accessible />);

    expect(screen.getByLabelText("Issue card")).toBeOnTheScreen();
  });

  describe("hideWhenKeyboardVisible", () => {
    const listeners = new Map<KeyboardEventName, () => void>();

    function emitKeyboard(kind: "Show" | "Hide") {
      for (const [eventName, listener] of listeners) {
        if (eventName.endsWith(kind)) listener();
      }
    }

    beforeEach(() => {
      listeners.clear();
      jest.spyOn(Keyboard, "isVisible").mockReturnValue(false);
      jest.spyOn(Keyboard, "addListener").mockImplementation((eventName, listener) => {
        listeners.set(eventName, listener as () => void);
        return { remove: () => listeners.delete(eventName) } as ReturnType<typeof Keyboard.addListener>;
      });
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it("hides while the keyboard is open and shows again when it closes", async () => {
      await render(<BaseView testID="view" hideWhenKeyboardVisible />);
      const view = () => screen.getByTestId("view", { includeHiddenElements: true });
      expect(view()).not.toHaveStyle({ display: "none" });

      await act(() => emitKeyboard("Show"));
      expect(view()).toHaveStyle({ display: "none" });

      await act(() => emitKeyboard("Hide"));
      expect(view()).not.toHaveStyle({ display: "none" });
    });

    it("starts hidden if the keyboard is already open", async () => {
      jest.spyOn(Keyboard, "isVisible").mockReturnValue(true);

      await render(<BaseView testID="view" hideWhenKeyboardVisible />);

      expect(screen.getByTestId("view", { includeHiddenElements: true })).toHaveStyle({ display: "none" });
    });

    it("removes its keyboard listeners on unmount", async () => {
      const { unmount } = await render(<BaseView hideWhenKeyboardVisible />);
      expect(listeners.size).toBe(2);

      await unmount();

      expect(listeners.size).toBe(0);
    });

    it("does not listen to the keyboard when the prop is off", async () => {
      await render(<BaseView testID="view" />);

      expect(Keyboard.addListener).not.toHaveBeenCalled();
    });
  });
});
