import type { Ref } from "react";
import { FlatList, type FlatListProps, RefreshControl } from "react-native";

import { useTheme } from "../../theme";

export type BaseListProps<T> = Omit<FlatListProps<T>, "refreshControl"> & {
  ref?: Ref<FlatList<T>>;
  /** Turns on pull-to-refresh. */
  onRefresh?: () => void;
  refreshing?: boolean;
};

export function BaseList<T>({ onRefresh, refreshing = false, ...rest }: BaseListProps<T>) {
  const { colors } = useTheme();

  return (
    <FlatList
      refreshControl={
        onRefresh && (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.textMuted}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
          />
        )
      }
      {...rest}
    />
  );
}
