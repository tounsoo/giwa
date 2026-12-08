import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, Nav } from "@tounsoo/todae";
import axe from "axe-core";
import { useState } from "react";
import { describe, expect, it } from "vite-plus/test";
import {
  AppShell,
  DataTable,
  FilterBar,
  GiwaProvider,
  PageHeader,
  StatusBadge,
  type DataTableColumn,
  type FilterFacet,
  type FilterValues,
  type GiwaStatus,
} from "../../src/index";

function createControllableMatchMedia(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const matchMedia = (query: string): MediaQueryList => ({
    get matches() {
      return matches;
    },
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (typeof listener === "function") {
        listeners.add(listener as (event: MediaQueryListEvent) => void);
      }
    },
    removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (typeof listener === "function") {
        listeners.delete(listener as (event: MediaQueryListEvent) => void);
      }
    },
    dispatchEvent: () => false,
  });

  function setMatches(next: boolean) {
    matches = next;
    const event = { matches: next, media: "(min-width: 48rem)" } as MediaQueryListEvent;
    for (const listener of listeners) {
      listener(event);
    }
  }

  return { matchMedia, setMatches };
}

interface SermonItem {
  readonly id: string;
  readonly title: string;
  readonly status: GiwaStatus;
  readonly wordCount: number;
}

const SAMPLE_ITEMS: readonly SermonItem[] = [
  { id: "s1", title: "Grace and Peace", status: "live", wordCount: 2400 },
  { id: "s2", title: "Morning Prayer", status: "staging", wordCount: 950 },
  { id: "s3", title: "Evening Study", status: "blocked", wordCount: 1620 },
  { id: "s4", title: "Psalm 23 Notes", status: "draft", wordCount: 780 },
];

const COLUMNS: readonly DataTableColumn<SermonItem>[] = [
  {
    key: "id",
    header: "ID",
    isRowHeader: true,
    sortable: true,
    sortValue: (row) => row.id,
    cell: (row) => row.id,
  },
  {
    key: "title",
    header: "Title",
    sortable: true,
    sortValue: (row) => row.title,
    cell: (row) => row.title,
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <StatusBadge status={row.status} />,
  },
  {
    key: "wordCount",
    header: "Words",
    align: "end",
    sortable: true,
    sortValue: (row) => row.wordCount,
    cell: (row) => String(row.wordCount),
  },
];

describe("Composite blocks (AppShell, DataTable, FilterBar)", () => {
  it("renders AppShell in wide Splitter mode, connects skip link to main, and collapses sidebar cleanly with 0 axe violations", async () => {
    const originalMatchMedia = window.matchMedia;
    const { matchMedia } = createControllableMatchMedia(true);
    window.matchMedia = matchMedia;

    try {
      const user = userEvent.setup();
      const { container } = render(
        <GiwaProvider locale="en">
          <AppShell
            data-testid="giwa-shell"
            brand="Giwa Studio"
            headerActions={<Button.Root variant="secondary">Account</Button.Root>}
            sidebar={
              <Nav.Root aria-label="Workspace">
                <Nav.Group label="Content">
                  <Nav.Item>
                    <Nav.Link href="#sermons" aria-current="page">
                      Sermons
                    </Nav.Link>
                  </Nav.Item>
                </Nav.Group>
              </Nav.Root>
            }
          >
            <h1>Sermon Queue</h1>
          </AppShell>
        </GiwaProvider>,
      );

      expect(screen.getByTestId("giwa-shell")).toBeInTheDocument();
      const skipLink = screen.getByRole("link", { name: "Skip to content" });
      const href = skipLink.getAttribute("href") ?? "";
      expect(href).toMatch(/^#.+/);
      expect(screen.getByRole("main")).toHaveAttribute("id", href.slice(1));

      expect(screen.getByRole("heading", { level: 1, name: "Sermon Queue" })).toBeInTheDocument();
      const navButton = screen.getByRole("button", { name: "Toggle navigation" });
      expect(navButton).toHaveAttribute("aria-expanded", "true");

      await user.click(navButton);
      expect(navButton).toHaveAttribute("aria-expanded", "false");

      const results = await axe.run(container);
      expect(results.violations).toHaveLength(0);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("opens Drawer below narrowBreakpoint, restores focus on Escape, and auto-closes drawer when widened", async () => {
    const originalMatchMedia = window.matchMedia;
    const { matchMedia, setMatches } = createControllableMatchMedia(false);
    window.matchMedia = matchMedia;

    try {
      const user = userEvent.setup();
      const { container } = render(
        <GiwaProvider locale="ko">
          <AppShell
            brand="기와 콘솔"
            sidebar={
              <Nav.Root aria-label="주 탐색">
                <Nav.Group>
                  <Nav.Item>
                    <Nav.Link href="#home" aria-current="page">
                      홈
                    </Nav.Link>
                  </Nav.Item>
                </Nav.Group>
              </Nav.Root>
            }
          >
            <h1>작업 현황</h1>
          </AppShell>
        </GiwaProvider>,
      );

      expect(screen.getByRole("link", { name: "본문으로 건너뛰기" })).toBeInTheDocument();
      const navButton = screen.getByRole("button", { name: "탐색 메뉴 열기" });
      expect(navButton).toHaveAttribute("aria-haspopup", "dialog");

      await user.click(navButton);
      const dialog = screen.getByRole("dialog");
      expect(within(dialog).getByRole("link", { name: "홈" })).toBeInTheDocument();

      fireEvent.keyDown(dialog, { key: "Escape" });
      await waitFor(() => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
      expect(navButton).toHaveFocus();

      // Re-open narrow drawer and simulate widening viewport across breakpoint.
      await user.click(navButton);
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      act(() => {
        setMatches(true);
      });
      await waitFor(() => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
      expect(screen.getByRole("button", { name: "탐색 메뉴 전환" })).toHaveAttribute(
        "aria-expanded",
        "true",
      );

      const results = await axe.run(container);
      expect(results.violations).toHaveLength(0);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("supports default search fallback, sorting, aria-disabled pagination, cross-page selection, and empty toolbar guard on DataTable", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <GiwaProvider locale="en">
        <main>
          <DataTable
            data-testid="sermon-table"
            caption="Sermons"
            rows={SAMPLE_ITEMS}
            getRowKey={(row) => row.id}
            getRowLabel={(row) => row.title}
            columns={COLUMNS}
            searchable
            searchLabel="Search sermons"
            selectable
            pageSize={2}
            bulkActions={(selectedKeys, clear) =>
              selectedKeys.length > 0 ? (
                <Button.Root variant="secondary" onClick={clear}>
                  {`Clear (${selectedKeys.length})`}
                </Button.Root>
              ) : null
            }
          />
        </main>
      </GiwaProvider>,
    );

    expect(screen.getByTestId("sermon-table")).toBeInTheDocument();
    // Bulk toolbar must not render empty role="toolbar" when 0 items are selected.
    expect(
      screen.queryByRole("toolbar", { name: "Selected item actions" }),
    ).not.toBeInTheDocument();

    const prevButton = screen.getByRole("button", { name: "Previous" });
    expect(prevButton).toHaveAttribute("aria-disabled", "true");
    expect(prevButton).not.toBeDisabled();

    // Select first row on page 1 -> bulk toolbar appears; navigate to page 2 -> select third row.
    await user.click(screen.getByRole("checkbox", { name: "Select Grace and Peace" }));
    expect(screen.getByText("1 selected")).toBeInTheDocument();
    expect(screen.getByRole("toolbar", { name: "Selected item actions" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Evening Study")).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "Select Evening Study" }));
    expect(screen.getByText("2 selected")).toBeInTheDocument();

    // Sort by Title ascending -> header exposes aria-sort.
    const titleSortBtn = screen.getByRole("button", { name: "Title" });
    await user.click(titleSortBtn);
    const titleHeader = titleSortBtn.closest("th");
    expect(titleHeader).toHaveAttribute("aria-sort", "ascending");

    // Default search without matchesSearch finds rows by getRowLabel / sortable columns.
    const searchInput = screen.getByRole("searchbox", { name: "Search sermons" });
    await user.type(searchInput, "Psalm 23");
    expect(screen.getByText("Psalm 23 Notes")).toBeInTheDocument();
    expect(screen.queryByText("Grace and Peace")).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, "nonexistent");
    expect(screen.getByText("No matching results")).toBeInTheDocument();

    await user.clear(searchInput);
    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);
  });

  it("supports multi-facet FilterBar with Badge counts, ChipList removal focus handoff, Clear all, and Korean labels", async () => {
    const facets: readonly FilterFacet[] = [
      {
        key: "status",
        label: "상태",
        options: [
          { value: "live", label: "운영 중" },
          { value: "blocked", label: "차단됨" },
        ],
      },
    ];

    function StatefulFilterBar() {
      const [filters, setFilters] = useState<FilterValues>({ status: [] });
      const activeCount = (filters["status"] ?? []).length;
      const shown = activeCount === 0 ? 4 : activeCount;
      return (
        <GiwaProvider locale="ko">
          <main>
            <FilterBar
              data-testid="giwa-filter-bar"
              facets={facets}
              value={filters}
              onValueChange={setFilters}
              filteredCount={shown}
              totalCount={4}
            />
          </main>
        </GiwaProvider>
      );
    }

    const user = userEvent.setup();
    const { container } = render(<StatefulFilterBar />);

    expect(screen.getByTestId("giwa-filter-bar")).toBeInTheDocument();
    const facetButton = screen.getByRole("button", { name: "상태" });
    await user.click(facetButton);

    const liveOption = await screen.findByRole("menuitemcheckbox", { name: "운영 중" });
    await user.click(liveOption);
    await user.keyboard("{Escape}");

    expect(screen.getByRole("button", { name: /상태.*1개 선택됨/ })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "적용된 필터" })).toBeInTheDocument();
    expect(screen.getByText("전체 4건 중 1건")).toBeInTheDocument();

    // Clearing all filters removes chip region and hands focus back to the first facet button.
    await user.click(screen.getByRole("button", { name: "모두 지우기" }));
    expect(screen.queryByRole("region", { name: "적용된 필터" })).not.toBeInTheDocument();
    expect(document.activeElement).toBe(facetButton);

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);
  });

  it("renders empty DataTable under PageHeader with h2 heading order (0 axe violations) and supports custom emptyTitleAs", async () => {
    const columns: readonly DataTableColumn<{ id: string; name: string }>[] = [
      { key: "name", header: "Name", cell: (row) => row.name, isRowHeader: true },
    ];

    const { container, rerender } = render(
      <GiwaProvider>
        <main>
          <PageHeader title="Audit Log" />
          <DataTable caption="Events" rows={[]} getRowKey={(row) => row.id} columns={columns} />
        </main>
      </GiwaProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Audit Log" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "No matching results" }),
    ).toBeInTheDocument();
    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);

    rerender(
      <GiwaProvider>
        <main>
          <PageHeader title="Audit Log" />
          <h2>Filtered Events</h2>
          <DataTable
            caption="Events"
            rows={[]}
            getRowKey={(row) => row.id}
            columns={columns}
            emptyTitleAs="h3"
          />
        </main>
      </GiwaProvider>,
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "No matching results" }),
    ).toBeInTheDocument();
  });
});
