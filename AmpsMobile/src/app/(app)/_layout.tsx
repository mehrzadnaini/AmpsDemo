import { DrawerNavigator } from "@amps-ui/navigation";
import { AppDrawerFooter, AppDrawerHeader } from "@features";

export default function AppLayout() {
  return (
    <DrawerNavigator header={<AppDrawerHeader />} footer={<AppDrawerFooter />}>
      <DrawerNavigator.Screen name="index" options={{ title: "Dashboard", drawerLabel: "Dashboard" }} />
    </DrawerNavigator>
  );
}
