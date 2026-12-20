import { StyleSheet } from "react-native";

import { BaseIcon, BaseScreen, BaseText, BaseView } from "@amps-ui";

const MAP_ICON = { ios: "map", android: "map" } as const;
const UNDER_CONSTRUCTION_ICON = {
  ios: "hammer",
  android: "construction",
} as const;
const MAP_ICON_SIZE = 48;

export function MapScreen() {
  return (
    <BaseScreen bottomBorder>
      <BaseView padding="xl" gap="lg" style={styles.content}>
        <BaseText variant="title">Map</BaseText>
        <BaseView
          gap="xl"
          style={styles.message}
          accessible
          accessibilityLabel="Map, under construction. See the stations and their open issues on a map."
        >
          <BaseIcon name={MAP_ICON} size={MAP_ICON_SIZE} color="textMuted" />
          <BaseText variant="subtitle" color="textMuted" align="center">
            See the stations and their open issues on a map.
          </BaseText>
          <BaseView row gap="sm" style={styles.badge}>
            <BaseIcon name={UNDER_CONSTRUCTION_ICON} color="danger" />
            <BaseText variant="caption" color="danger">
              Under construction
            </BaseText>
          </BaseView>
        </BaseView>
      </BaseView>
    </BaseScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  message: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    alignItems: "center",
  },
});
