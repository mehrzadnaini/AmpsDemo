import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet } from "react-native";

import {
  BaseButton,
  BaseList,
  BaseScreen,
  BaseSpinner,
  BaseText,
  BaseView,
  SEPARATOR_WIDTH,
  SPACING,
  useTheme,
} from "@amps-ui";
import { useStations } from "@features/stations";
import { useDebouncedValue } from "@hooks";

import { useIssueList } from "../service";
import { ActiveFilters } from "./active-filters";
import { FilterBar } from "./filter-bar";
import { FiltersModal, type ModalFilters } from "./filters-modal";
import { IssueRow } from "./issue-row";

const SEARCH_DELAY_MS = 300;
// In screen heights left to scroll: the next page loads while two screens of rows remain, so a quick scroll doesn't hit the end and wait.
const LOAD_MORE_THRESHOLD = 2;

export function IssueListScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { stations } = useStations();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<ModalFilters>({});
  const [isFiltersOpen, setFiltersOpen] = useState(false);
  // A new key each time the modal opens, so its draft starts from the applied filters.
  const [filtersSession, setFiltersSession] = useState(0);
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DELAY_MS);
  const activeFilterCount = Object.values(filters).filter(
    (value) => value !== undefined,
  ).length;
  const hasFilters = activeFilterCount > 0 || debouncedSearch !== "";
  const list = useIssueList({
    ...filters,
    search: debouncedSearch || undefined,
  });

  const openFilters = () => {
    setFiltersSession((session) => session + 1);
    setFiltersOpen(true);
  };
  const applyFilters = (next: ModalFilters) => {
    setFilters(next);
    setFiltersOpen(false);
  };

  return (
    <BaseScreen bottomBorder>
      <BaseView gap="md" style={[styles.toolbar, { borderColor: colors.separator }]}>
        <FilterBar
          search={search}
          activeFilterCount={activeFilterCount}
          onSearchChange={setSearch}
          onOpenFilters={openFilters}
        />
        <ActiveFilters
          filters={filters}
          stations={stations}
          onRemove={(key) =>
            setFilters((current) => ({ ...current, [key]: undefined }))
          }
          onClearAll={() => setFilters({})}
        />
      </BaseView>

      <BaseView background="background" style={styles.body}>
        {list.isLoading ? (
          <BaseView style={styles.centered}>
            <BaseSpinner accessibilityLabel="Loading issues" />
          </BaseView>
        ) : list.error && list.issues.length === 0 ? (
          <BaseView padding="lg" gap="md" style={styles.centered}>
            <BaseText
              color="textMuted"
              accessibilityRole="alert"
              align="center"
            >
              {list.error.message}
            </BaseText>
            <BaseButton
              title="Try again"
              variant="secondary"
              onPress={list.refresh}
            />
          </BaseView>
        ) : (
          <BaseList
            testID="issue-list"
            data={list.issues}
            keyExtractor={(issue) => issue.id}
            renderItem={({ item }) => (
              <IssueRow
                issue={item}
                onPress={() =>
                  router.push({
                    pathname: "/issues/[id]",
                    params: { id: item.id },
                  })
                }
              />
            )}
            contentContainerStyle={styles.content}
            onEndReached={list.loadMore}
            onEndReachedThreshold={LOAD_MORE_THRESHOLD}
            refreshing={list.isRefreshing}
            onRefresh={list.refresh}
            ListEmptyComponent={
              <BaseText color="textMuted" align="center">
                {hasFilters
                  ? "No issues match these filters."
                  : "No issues logged yet."}
              </BaseText>
            }
            ListFooterComponent={
              list.isLoadingMore ? (
                <BaseSpinner accessibilityLabel="Loading more issues" />
              ) : list.error ? (
                <BaseButton
                  title="Couldn't load more. Try again"
                  variant="secondary"
                  onPress={list.loadMore}
                />
              ) : undefined
            }
          />
        )}
      </BaseView>

      <FiltersModal
        key={filtersSession}
        visible={isFiltersOpen}
        filters={filters}
        stations={stations}
        onApply={applyFilters}
        onClose={() => setFiltersOpen(false)}
      />
    </BaseScreen>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.lg,
    borderBottomWidth: SEPARATOR_WIDTH,
  },
  body: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
});
