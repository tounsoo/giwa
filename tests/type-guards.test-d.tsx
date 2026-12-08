import type { ReactElement } from "react";
import {
  AppShell,
  ConfirmDialog,
  DataTable,
  EmptyState,
  FilterBar,
  IconButton,
  StatusBadge,
  Text,
} from "../src/index";

const icon = <span aria-hidden="true">*</span>;

export function verifyBannedProps(): ReactElement[] {
  return [
    // @ts-expect-error IconButton requires aria-label
    <IconButton key="1" icon={icon} />,
    // @ts-expect-error IconButton disallows children
    <IconButton key="2" aria-label="Edit" icon={icon}>
      Edit
    </IconButton>,
    // @ts-expect-error StatusBadge bans raw Todae tone prop
    <StatusBadge key="3" status="live" tone="info" />,
    // @ts-expect-error EmptyState bans multi-action prop name
    <EmptyState key="4" title="Empty" actions={icon} />,
    <ConfirmDialog
      key="5"
      title="Confirm"
      description="Sure?"
      // @ts-expect-error ConfirmDialog restricts confirmTone to primary | critical
      confirmTone="danger"
      onConfirm={() => {}}
    />,
    // @ts-expect-error Text bans raw Todae variant prop in favor of textRole
    <Text key="6" variant="label">
      Label
    </Text>,
    <DataTable
      key="7"
      caption="Rows"
      rows={[{ id: "1" }]}
      getRowKey={(row) => row.id}
      columns={[
        // @ts-expect-error DataTable sortable column requires sortValue
        { key: "id", header: "ID", cell: (row) => row.id, sortable: true },
      ]}
    />,
  ];
}

export function verifyCompositeForwarding(): ReactElement[] {
  return [
    <AppShell key="shell" id="main-shell" data-test="ok" brand="Giwa" sidebar={<nav />}>
      Content
    </AppShell>,
    <FilterBar key="filter" data-test="ok" facets={[]} value={{}} onValueChange={() => {}} />,
    <DataTable
      key="table"
      data-test="ok"
      caption="Items"
      rows={[{ id: "1" }]}
      getRowKey={(r) => r.id}
      columns={[{ key: "id", header: "ID", cell: (r) => r.id }]}
    />,
  ];
}
