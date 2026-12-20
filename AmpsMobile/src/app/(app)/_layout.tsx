import { TabNavigator, type TabNavigatorTab } from "@amps-ui/navigation";

const TABS: readonly TabNavigatorTab[] = [
  {
    name: "(issues)",
    title: "Issues",
    icon: { ios: "exclamationmark.triangle", android: "warning" },
  },
  {
    name: "new-issue",
    title: "New issue",
    icon: { ios: "plus.circle", android: "add_circle" },
  },
  { name: "map", title: "Map", icon: { ios: "map", android: "map" } },
  {
    name: "settings",
    title: "Settings",
    icon: { ios: "gearshape", android: "settings" },
  },
];

export default function AppLayout() {
  return <TabNavigator tabs={TABS} />;
}
