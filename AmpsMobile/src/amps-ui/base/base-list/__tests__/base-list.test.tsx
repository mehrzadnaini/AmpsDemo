import { act, render, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import type { RefreshControlProps } from "react-native";

import { COLORS } from "../../../theme";
import { BaseText } from "../../base-text";
import { BaseList } from "../base-list";

const renderItem = ({ item }: { item: string }) => <BaseText>{item}</BaseText>;

describe("BaseList", () => {
  it("renders its items", async () => {
    await render(<BaseList data={["Cable cut", "Damaged connector"]} keyExtractor={(item) => item} renderItem={renderItem} />);

    expect(screen.getByText("Cable cut")).toBeOnTheScreen();
    expect(screen.getByText("Damaged connector")).toBeOnTheScreen();
  });

  it("has pull-to-refresh in the theme's colours only when given onRefresh", async () => {
    const onRefresh = jest.fn();
    await render(
      <BaseList testID="list" data={["a"]} keyExtractor={(item) => item} renderItem={renderItem} onRefresh={onRefresh} refreshing />,
    );

    // Jest's stand-in for the native refresh control drops its props, so read the element the list hands to its scroll view.
    const refreshControl: ReactElement<RefreshControlProps> = screen.getByTestId("list").props.refreshControl;
    expect(refreshControl.props).toMatchObject({ refreshing: true, tintColor: COLORS.light.textMuted });
    await act(async () => refreshControl.props.onRefresh?.());
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("has no pull-to-refresh without onRefresh", async () => {
    await render(<BaseList testID="list" data={["a"]} keyExtractor={(item) => item} renderItem={renderItem} />);

    expect(screen.getByTestId("list").props.refreshControl).toBeFalsy();
  });
});
