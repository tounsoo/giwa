import {
  Checkbox,
  Field,
  Pagination,
  paginationRange,
  ScrollArea,
  Stack,
  Table,
  Toolbar,
  useAnnouncer,
  useSelection,
  VisuallyHidden,
  type EmptyStateTitleAs,
  type StackRootProps,
  type TableSort,
} from "@tounsoo/todae";
import { useCallback, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { EmptyState } from "./EmptyState";
import { FormField } from "./FormField";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

interface DataTableColumnBase<T> {
  readonly key: string;
  readonly header: ReactNode;
  readonly cell: (row: T) => ReactNode;
  readonly isRowHeader?: boolean;
  readonly align?: "start" | "end";
}

export type DataTableColumn<T> = DataTableColumnBase<T> &
  (
    | {
        readonly sortable: true;
        readonly sortValue: (row: T) => string | number;
      }
    | {
        readonly sortable?: false;
        readonly sortValue?: undefined;
      }
  );

export interface DataTableSort {
  readonly column: string;
  readonly direction: "ascending" | "descending";
}

export type DataTableProps<T, K extends string | number = string> = {
  readonly caption: ReactNode;
  readonly rows: readonly T[];
  readonly getRowKey: (row: T) => K;
  readonly columns: readonly DataTableColumn<T>[];
  readonly getRowLabel?: (row: T) => string;
  readonly searchable?: boolean;
  readonly searchLabel?: string;
  readonly matchesSearch?: (row: T, query: string) => boolean;
  readonly selectable?: boolean;
  readonly selectedKeys?: readonly K[];
  readonly onSelectedKeysChange?: (keys: K[]) => void;
  readonly bulkActions?: (selectedKeys: readonly K[], clear: () => void) => ReactNode;
  readonly pageSize?: number;
  readonly initialSort?: DataTableSort;
  readonly emptyTitle?: ReactNode;
  readonly emptyDescription?: ReactNode;
  readonly emptyTitleAs?: EmptyStateTitleAs;
  readonly emptyState?: ReactNode;
} & Omit<StackRootProps, "children" | "gap">;

function compareSortValues(a: string | number, b: string | number): number {
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  return String(a).localeCompare(String(b));
}

export function DataTable<T, K extends string | number = string>({
  caption,
  rows,
  getRowKey,
  columns,
  getRowLabel,
  searchable = false,
  searchLabel,
  matchesSearch,
  selectable = false,
  selectedKeys,
  onSelectedKeysChange,
  bulkActions,
  pageSize,
  initialSort,
  emptyTitle,
  emptyDescription,
  emptyTitleAs = "h2",
  emptyState,
  className,
  "aria-label": ariaLabel,
  ref,
  ...rest
}: DataTableProps<T, K>) {
  const { strings } = useGiwa();
  const searchId = useId();
  const captionId = useId();
  const announce = useAnnouncer();

  const [query, setQuery] = useState("");
  const [sortState, setSortState] = useState<DataTableSort | null>(() => {
    if (initialSort) return initialSort;
    const firstSortable = columns.find((col) => col.sortable && col.sortValue);
    return firstSortable ? { column: firstSortable.key, direction: "ascending" } : null;
  });
  const [page, setPage] = useState(1);

  const filteredRows = useMemo(() => {
    const trimmed = query.trim();
    if (!searchable || trimmed.length === 0) {
      return rows;
    }
    if (matchesSearch) {
      return rows.filter((row) => matchesSearch(row, trimmed));
    }
    const needle = trimmed.toLowerCase();
    return rows.filter((row) => {
      const parts: string[] = [String(getRowKey(row))];
      if (getRowLabel) {
        parts.push(getRowLabel(row));
      }
      for (const col of columns) {
        if (col.sortable) {
          parts.push(String(col.sortValue(row)));
        }
      }
      return parts.some((part) => part.toLowerCase().includes(needle));
    });
  }, [rows, query, searchable, matchesSearch, getRowKey, getRowLabel, columns]);

  const sortedRows = useMemo(() => {
    if (!sortState) return filteredRows;
    const col = columns.find((c) => c.key === sortState.column);
    if (!col?.sortable) return filteredRows;
    const getSortVal = col.sortValue;
    const multiplier = sortState.direction === "ascending" ? 1 : -1;
    return [...filteredRows].sort(
      (a, b) => multiplier * compareSortValues(getSortVal(a), getSortVal(b)),
    );
  }, [filteredRows, sortState, columns]);

  const effectivePageSize = pageSize && pageSize > 0 ? pageSize : Math.max(1, sortedRows.length);
  const pageCount = Math.max(1, Math.ceil(sortedRows.length / effectivePageSize));
  const currentPage = Math.min(page, pageCount);

  useEffect(() => {
    if (page > pageCount) {
      setPage(pageCount);
    }
  }, [page, pageCount]);

  const pageRows = useMemo(() => {
    if (!pageSize || pageSize <= 0) return sortedRows;
    const offset = (currentPage - 1) * pageSize;
    return sortedRows.slice(offset, offset + pageSize);
  }, [sortedRows, pageSize, currentPage]);

  const pageKeys = useMemo(() => pageRows.map(getRowKey), [pageRows, getRowKey]);
  const selection = useSelection<K>({
    keys: pageKeys,
    value: selectedKeys,
    onValueChange: onSelectedKeysChange,
  });

  const selectedCount = selection.value.length;

  const handleSort = useCallback((columnKey: string) => {
    setSortState((prev) => {
      const nextDirection: "ascending" | "descending" =
        prev?.column === columnKey && prev.direction === "ascending" ? "descending" : "ascending";
      return { column: columnKey, direction: nextDirection };
    });
    setPage(1);
  }, []);

  const handleQueryChange = useCallback((nextQuery: string) => {
    setQuery(nextQuery);
    setPage(1);
  }, []);

  const handleGoToPage = useCallback(
    (targetPage: number) => {
      if (targetPage < 1 || targetPage > pageCount || targetPage === currentPage) return;
      setPage(targetPage);
      announce(strings.pageOf(targetPage, pageCount));
    },
    [announce, currentPage, pageCount, strings],
  );

  const bulkContent = bulkActions ? bulkActions(selection.value, selection.clear) : null;
  const showBulkToolbar = hasSlotContent(bulkContent);
  const totalColSpan = columns.length + (selectable ? 1 : 0);
  const rootClassName = ["giwa-data-table", className].filter(Boolean).join(" ");

  return (
    <Stack.Root ref={ref} gap="normal" className={rootClassName} {...rest}>
      {searchable ? (
        <FormField label={searchLabel ?? strings.searchPlaceholder} id={searchId}>
          <Field.TextInput
            type="search"
            className="giwa-text-input"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
          />
        </FormField>
      ) : null}

      {selectable || showBulkToolbar ? (
        <div className="giwa-data-table__toolbar">
          {selectable ? (
            <Text textRole="body" tone="muted">
              {selectedCount === 0
                ? strings.showingResults(sortedRows.length, rows.length)
                : strings.selectedCount(selectedCount)}
            </Text>
          ) : null}
          {showBulkToolbar ? (
            <Toolbar.Root aria-label={strings.bulkActions}>{bulkContent}</Toolbar.Root>
          ) : null}
        </div>
      ) : null}

      <ScrollArea.Root
        axis="inline"
        focusable
        className="giwa-data-table__frame"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel ? undefined : captionId}
      >
        <Table.Root>
          <Table.Caption id={captionId}>{caption}</Table.Caption>
          <Table.Head>
            <Table.Row>
              {selectable ? (
                <Table.HeaderCell scope="col">
                  <Checkbox.Root {...selection.getSelectAllProps()}>
                    <VisuallyHidden.Root>{strings.selectAllRows}</VisuallyHidden.Root>
                  </Checkbox.Root>
                </Table.HeaderCell>
              ) : null}
              {columns.map((column) => {
                const sort: TableSort | undefined = column.sortable
                  ? sortState?.column === column.key
                    ? sortState.direction
                    : "none"
                  : undefined;
                const cellClass = column.align === "end" ? "giwa-data-table__cell--end" : undefined;

                return (
                  <Table.HeaderCell key={column.key} scope="col" sort={sort} className={cellClass}>
                    {column.sortable ? (
                      <Table.SortButton onClick={() => handleSort(column.key)}>
                        {column.header}
                      </Table.SortButton>
                    ) : (
                      column.header
                    )}
                  </Table.HeaderCell>
                );
              })}
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {pageRows.map((row) => {
              const rowKey = getRowKey(row);
              const rowLabel = getRowLabel ? getRowLabel(row) : String(rowKey);
              return (
                <Table.Row
                  key={String(rowKey)}
                  selected={selectable && selection.isSelected(rowKey)}
                >
                  {selectable ? (
                    <Table.Cell>
                      <Checkbox.Root {...selection.getCheckboxProps(rowKey)}>
                        <VisuallyHidden.Root>{strings.selectRow(rowLabel)}</VisuallyHidden.Root>
                      </Checkbox.Root>
                    </Table.Cell>
                  ) : null}
                  {columns.map((column) => {
                    const cellClass =
                      column.align === "end" ? "giwa-data-table__cell--end" : undefined;
                    if (column.isRowHeader) {
                      return (
                        <Table.HeaderCell key={column.key} scope="row" className={cellClass}>
                          {column.cell(row)}
                        </Table.HeaderCell>
                      );
                    }
                    return (
                      <Table.Cell key={column.key} className={cellClass}>
                        {column.cell(row)}
                      </Table.Cell>
                    );
                  })}
                </Table.Row>
              );
            })}
            {pageRows.length === 0 ? (
              <Table.Row>
                <Table.Cell colSpan={totalColSpan}>
                  {emptyState ?? (
                    <EmptyState
                      title={emptyTitle ?? strings.noResults}
                      description={emptyDescription}
                      titleAs={emptyTitleAs}
                    />
                  )}
                </Table.Cell>
              </Table.Row>
            ) : null}
          </Table.Body>
        </Table.Root>
      </ScrollArea.Root>

      {pageCount > 1 ? (
        <Pagination.Root className="giwa-data-table__pagination">
          <Pagination.Item>
            <button
              type="button"
              aria-disabled={currentPage <= 1 ? "true" : undefined}
              onClick={() => handleGoToPage(currentPage - 1)}
            >
              {strings.previousPage}
            </button>
          </Pagination.Item>
          {paginationRange({ page: currentPage, count: pageCount }).map((item) =>
            typeof item === "number" ? (
              <Pagination.Item key={item}>
                <button
                  type="button"
                  aria-current={item === currentPage ? "page" : undefined}
                  onClick={() => handleGoToPage(item)}
                >
                  {item}
                </button>
              </Pagination.Item>
            ) : (
              <Pagination.Ellipsis key={item} />
            ),
          )}
          <Pagination.Item>
            <button
              type="button"
              aria-disabled={currentPage >= pageCount ? "true" : undefined}
              onClick={() => handleGoToPage(currentPage + 1)}
            >
              {strings.nextPage}
            </button>
          </Pagination.Item>
        </Pagination.Root>
      ) : null}
    </Stack.Root>
  );
}
