import { Button, Stack } from "@tounsoo/todae";
import { useMemo, useState } from "react";
import {
  DataTable,
  FilterBar,
  GiwaProvider,
  PageHeader,
  StatusBadge,
  type DataTableColumn,
  type FilterFacet,
  type FilterValues,
  type GiwaLocale,
  type GiwaStatus,
} from "../index";

export interface DataTablesAndListsExampleProps {
  readonly locale?: GiwaLocale;
}

interface SermonRecord {
  readonly id: string;
  readonly title: string;
  readonly status: GiwaStatus;
  readonly segments: number;
}

const RECORDS: readonly SermonRecord[] = [
  { id: "sermon-1", title: "Sunday Worship — Romans 8", status: "live", segments: 142 },
  { id: "sermon-2", title: "Wednesday Study — Psalm 23", status: "staging", segments: 64 },
  { id: "sermon-3", title: "Youth Retreat — Ephesians 2", status: "blocked", segments: 89 },
  { id: "sermon-4", title: "Dawn Prayer — Mark 4", status: "draft", segments: 31 },
];

const COPY = {
  en: {
    title: "Sermon Library",
    description: "Filter, sort, and run bulk updates on sermon transcripts.",
    caption: "Translated sermon records",
    colTitle: "Title",
    colStatus: "Status",
    colSegments: "Segments",
    facetStatus: "Status",
    clearSelection: "Clear selection",
    statusLive: "Live",
    statusStaging: "Staging",
    statusBlocked: "Blocked",
    statusDraft: "Draft",
  },
  ko: {
    title: "설교 라이브러리",
    description: "설교 녹취 목록을 필터링·정렬하고 일괄 작업을 실행합니다.",
    caption: "설교 번역 기록",
    colTitle: "제목",
    colStatus: "상태",
    colSegments: "문단 수",
    facetStatus: "상태",
    clearSelection: "선택 해제",
    statusLive: "운영 중",
    statusStaging: "스테이징",
    statusBlocked: "차단됨",
    statusDraft: "초안",
  },
} as const;

export function DataTablesAndListsExample({ locale = "en" }: DataTablesAndListsExampleProps) {
  const t = COPY[locale];
  const [filters, setFilters] = useState<FilterValues>({ status: [] });

  const facets = useMemo<readonly FilterFacet[]>(
    () => [
      {
        key: "status",
        label: t.facetStatus,
        options: [
          { value: "live", label: t.statusLive, tone: "success" },
          { value: "staging", label: t.statusStaging, tone: "warning" },
          { value: "blocked", label: t.statusBlocked, tone: "critical" },
          { value: "draft", label: t.statusDraft, tone: "neutral" },
        ],
      },
    ],
    [t.facetStatus, t.statusBlocked, t.statusDraft, t.statusLive, t.statusStaging],
  );

  const filtered = useMemo(() => {
    const selectedStatuses = filters["status"] ?? [];
    if (selectedStatuses.length === 0) return RECORDS;
    return RECORDS.filter((row) => selectedStatuses.includes(row.status));
  }, [filters]);

  const columns: readonly DataTableColumn<SermonRecord>[] = [
    {
      key: "title",
      header: t.colTitle,
      cell: (row) => row.title,
      isRowHeader: true,
      sortable: true,
      sortValue: (row) => row.title,
    },
    {
      key: "status",
      header: t.colStatus,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "segments",
      header: t.colSegments,
      cell: (row) => row.segments,
      align: "end",
      sortable: true,
      sortValue: (row) => row.segments,
    },
  ];

  return (
    <GiwaProvider locale={locale}>
      <main>
        <PageHeader title={t.title} description={t.description} />
        <Stack.Root gap="normal">
          <FilterBar
            facets={facets}
            value={filters}
            onValueChange={setFilters}
            filteredCount={filtered.length}
            totalCount={RECORDS.length}
          />
          <DataTable
            caption={t.caption}
            rows={filtered}
            getRowKey={(row) => row.id}
            getRowLabel={(row) => row.title}
            columns={columns}
            searchable
            matchesSearch={(row, query) =>
              `${row.id} ${row.title} ${row.status}`.toLowerCase().includes(query.toLowerCase())
            }
            selectable
            pageSize={3}
            bulkActions={(selectedKeys, clear) => (
              <Button.Root
                type="button"
                variant="secondary"
                disabled={selectedKeys.length === 0}
                onClick={clear}
              >
                {t.clearSelection}
              </Button.Root>
            )}
          />
        </Stack.Root>
      </main>
    </GiwaProvider>
  );
}
