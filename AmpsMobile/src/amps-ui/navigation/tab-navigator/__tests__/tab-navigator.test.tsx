import { render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { COLORS } from "../../../theme";
import { TabNavigator } from "../tab-navigator";

jest.mock("expo-router/native-tabs", () => {
  const { Text, View } = jest.requireActual("react-native");
  const Trigger = ({ name, children }: { name: string; children: ReactNode }) => (
    <View testID={`tab-${name}`}>{children}</View>
  );
  Trigger.Icon = function Icon({ sf, md }: { sf: string; md: string }) {
    return <Text>{`icon ${sf} ${md}`}</Text>;
  };
  Trigger.Label = function Label({ children }: { children: ReactNode }) {
    return <Text>{children}</Text>;
  };
  const NativeTabs = ({ children, ...props }: { children: ReactNode }) => (
    <View testID="tabs" {...props}>
      {children}
    </View>
  );
  NativeTabs.Trigger = Trigger;
  return { NativeTabs };
});

describe("TabNavigator", () => {
  it("declares one tab per entry, with its label and platform icons", async () => {
    await render(
      <TabNavigator
        tabs={[
          { name: "index", title: "Dashboard", icon: { ios: "house", android: "home" } },
          { name: "issues", title: "Issues", icon: { ios: "list.bullet", android: "list" } },
        ]}
      />,
    );

    expect(screen.getByTestId("tab-index")).toHaveTextContent("icon house homeDashboard");
    expect(screen.getByTestId("tab-issues")).toHaveTextContent("icon list.bullet listIssues");
  });

  it("always shows every tab's label", async () => {
    await render(<TabNavigator tabs={[{ name: "index", title: "Dashboard", icon: { ios: "house", android: "home" } }]} />);

    expect(screen.getByTestId("tabs")).toHaveProp("labelVisibilityMode", "labeled");
  });

  it("gives the tab bar the background colour, leaving the line above it to BaseScreen", async () => {
    await render(<TabNavigator tabs={[{ name: "index", title: "Dashboard", icon: { ios: "house", android: "home" } }]} />);

    const tabs = screen.getByTestId("tabs");
    expect(tabs).toHaveProp("backgroundColor", COLORS.light.background);
    expect(tabs).toHaveProp("shadowColor", "transparent");
    expect(tabs).toHaveProp("disableTransparentOnScrollEdge", true);
  });
});
