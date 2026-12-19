import { Drawer } from "expo-router/drawer";
import type { ReactNode } from "react";

import { DrawerNavigatorContent } from "./drawer-navigator-content";

export type DrawerNavigatorProps = {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

export function DrawerNavigator({ header, footer, children }: DrawerNavigatorProps) {
  return (
    <Drawer drawerContent={(props) => <DrawerNavigatorContent {...props} header={header} footer={footer} />}>
      {children}
    </Drawer>
  );
}

DrawerNavigator.Screen = Drawer.Screen;
