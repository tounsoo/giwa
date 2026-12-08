import type { Strings } from "@tounsoo/todae";

export type GiwaLocale = "en" | "ko";

export type GiwaStatus =
  | "live"
  | "staging"
  | "blocked"
  | "draft"
  | "archived"
  | "info"
  | "success"
  | "warning"
  | "critical";

export interface GiwaStrings {
  readonly cancel: string;
  readonly confirm: string;
  readonly close: string;
  readonly skipToContent: string;
  readonly navigation: string;
  readonly navigationDrawer: string;
  readonly openNavigation: string;
  readonly toggleNavigation: string;
  readonly resizeNavigation: string;
  readonly loading: string;
  readonly empty: string;
  readonly retry: string;
  readonly searchPlaceholder: string;
  readonly clearFilters: string;
  readonly clearAll: string;
  readonly filters: string;
  readonly activeFilters: string;
  readonly showingResults: (shown: number, total: number) => string;
  readonly bulkActions: string;
  readonly previousPage: string;
  readonly nextPage: string;
  readonly pageOf: (current: number, total: number) => string;
  readonly selectAllRows: string;
  readonly selectRow: (label: string) => string;
  readonly selectedCount: (count: number) => string;
  readonly noResults: string;
  readonly statusLabels: Readonly<Record<GiwaStatus, string>>;
}

export interface GiwaLocaleBundle {
  readonly todae: Readonly<Strings>;
  readonly giwa: GiwaStrings;
}
