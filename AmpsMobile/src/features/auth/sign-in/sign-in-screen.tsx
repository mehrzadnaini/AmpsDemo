import { useRef, useState } from "react";
import { StyleSheet } from "react-native";

import {
  BaseButton,
  BaseImage,
  BaseScrollView,
  BaseText,
  BaseTextField,
  type BaseTextFieldRef,
  BaseView,
  SPACING,
} from "@amps-ui";
import { IMAGES } from "@assets";

import { DEMO_ACCOUNTS, useAuth } from "../service";

export function SignInScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const passwordRef = useRef<BaseTextFieldRef>(null);

  async function handleSubmit() {
    if (isSubmitting) return;
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await signIn({ email: email.trim(), password });
      // On success the route guard swaps this screen for the issue list, so no state update here.
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Sign-in failed. Try again.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <BaseScrollView
      background="background"
      padding="xl"
      gap="lg"
      style={{ ...styles.flex, paddingTop: "20%" }}
    >
      <BaseView hideWhenKeyboardVisible gap="xl" style={styles.brand}>
        <BaseImage
          source={IMAGES.logo}
          alt="Amps logo"
          tint="text"
          contentFit="contain"
          style={styles.logo}
        />
        <BaseText>Change AMPS</BaseText>
      </BaseView>

      <BaseView gap="xs">
        <BaseText variant="title">Sign in</BaseText>
        <BaseText color="textMuted">
          Log and track maintenance issues at charging stations.
        </BaseText>
      </BaseView>

      <BaseView gap="md">
        <BaseTextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
          autoFocus
          editable={!isSubmitting}
        />
        <BaseTextField
          ref={passwordRef}
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={handleSubmit}
          editable={!isSubmitting}
        />
      </BaseView>

      {error && (
        <BaseText color="danger" accessibilityRole="alert">
          {error}
        </BaseText>
      )}

      <BaseButton
        title="Sign in"
        loading={isSubmitting}
        onPress={handleSubmit}
      />

      <BaseText variant="caption" color="textMuted">
        {DEMO_ACCOUNTS_TEXT}
      </BaseText>
    </BaseScrollView>
  );
}

const DEMO_ACCOUNTS_TEXT = [
  "Demo accounts:",
  ...DEMO_ACCOUNTS.map(({ role, email, password }) => `${role}: ${email} / ${password}`),
].join("\n");

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  brand: {
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  logo: {
    width: 72,
    height: 72,
  },
});
