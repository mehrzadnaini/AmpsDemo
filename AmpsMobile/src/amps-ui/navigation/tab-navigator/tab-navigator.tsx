import {
  NativeTabs,
  type MaterialIcon,
  type SFSymbolIcon,
} from "expo-router/native-tabs";

import { useTheme } from "../../theme";

export type TabNavigatorTab = {
  name: string;
  title: string;
  icon: {
    ios: Extract<SFSymbolIcon["sf"], string>;
    android: Extract<MaterialIcon["md"], string>;
  };
};

export type TabNavigatorProps = {
  tabs: readonly TabNavigatorTab[];
};

export function TabNavigator({ tabs }: TabNavigatorProps) {
  const { colors } = useTheme();

  return (
    <NativeTabs
      backgroundColor={colors.background}
      shadowColor="transparent"
      disableTransparentOnScrollEdge
      labelVisibilityMode="labeled"
    >
      {tabs.map((tab) => (
        <NativeTabs.Trigger
          key={tab.name}
          name={tab.name}
          disableAutomaticContentInsets
        >
          <NativeTabs.Trigger.Icon sf={tab.icon.ios} md={tab.icon.android} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
