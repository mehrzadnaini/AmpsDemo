import { render, screen } from "@testing-library/react-native";
import type { DrawerContentComponentProps } from "expo-router/drawer";
import type { ReactNode } from "react";

import { BaseText } from "../../../base";
import { DrawerNavigatorContent } from "../drawer-navigator-content";

jest.mock("expo-router/drawer", () => {
  const { Text } = jest.requireActual("react-native");
  return {
    DrawerContentScrollView: ({ children }: { children: ReactNode }) => children,
    DrawerItemList: () => <Text>Route links</Text>,
  };
});

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

const navigation = {} as DrawerContentComponentProps;

describe("DrawerNavigatorContent", () => {
  it("renders the header above the route links and the footer", async () => {
    await render(
      <DrawerNavigatorContent
        {...navigation}
        header={<BaseText>Sam Technician</BaseText>}
        footer={<BaseText>Version 1.0.0</BaseText>}
      />,
    );

    expect(screen.getByText("Sam Technician")).toBeOnTheScreen();
    expect(screen.getByText("Route links")).toBeOnTheScreen();
    expect(screen.getByText("Version 1.0.0")).toBeOnTheScreen();
  });

  it("renders only the route links without a header or footer", async () => {
    await render(<DrawerNavigatorContent {...navigation} />);

    expect(screen.getByText("Route links")).toBeOnTheScreen();
  });
});
