import { useEffect, useState } from "react";
import { Keyboard, Platform } from "react-native";

// iOS has "will" events, so the UI can react as the keyboard starts moving; Android only has "did" events.
const SHOW_EVENT = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
const HIDE_EVENT = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

export function useKeyboardVisible(enabled = true): boolean {
  const [isVisible, setIsVisible] = useState(() => Keyboard.isVisible());

  useEffect(() => {
    if (!enabled) return;

    const showSubscription = Keyboard.addListener(SHOW_EVENT, () => setIsVisible(true));
    const hideSubscription = Keyboard.addListener(HIDE_EVENT, () => setIsVisible(false));

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [enabled]);

  return enabled && isVisible;
}
