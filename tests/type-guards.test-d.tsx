import type { ReactElement } from "react";
import {
  Accordion,
  ActionMenu,
  AppShell,
  Banner,
  Button,
  Card,
  Combobox,
  CommandPalette,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  FileUpload,
  FilterBar,
  FormDialog,
  GiwaProvider,
  Grid,
  IconButton,
  Link,
  LoadingState,
  ResponsiveSheet,
  ScrollArea,
  Separator,
  Stack,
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
    <GiwaProvider
      key="8"
      overrides={{
        // @ts-expect-error Brand accent overrides require ThemeColorValue, not ThemeDimensionValue
        "giwa.brand.accent": { value: 2, unit: "rem" },
      }}
    >
      Content
    </GiwaProvider>,
    <GiwaProvider
      key="9"
      overrides={{
        // @ts-expect-error Font family overrides require ThemeFontFamilyValue, not number
        "giwa.brand.font-sans": 400,
      }}
    >
      Content
    </GiwaProvider>,
    <GiwaProvider
      key="10"
      overrides={{
        // @ts-expect-error Overridden Todae color tokens stay narrowed to ThemeColorValue
        "color.accent.default": { value: 1, unit: "rem" },
      }}
    >
      Content
    </GiwaProvider>,
  ];
}

export function verifyCompositeForwarding(): ReactElement[] {
  return [
    <GiwaProvider
      key="provider"
      overrides={{
        "giwa.brand.accent": { colorSpace: "oklch", components: [0.45, 0.14, 258] },
        "giwa.brand.font-sans": ["IBM Plex Sans", "IBM Plex Sans KR", "sans-serif"],
        "giwa.layout.page": { value: 2, unit: "rem" },
      }}
    >
      Content
    </GiwaProvider>,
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
    // @ts-expect-error Banner disallows children
    <Banner key="banner-bad-children" title="Saved">
      Body
    </Banner>,
    // @ts-expect-error Banner restricts tone to BannerTone
    <Banner key="banner-bad-tone" title="Saved" tone="danger" />,
    <Banner key="banner" data-test="ok" title="Saved" tone="success" dismissible />,
    // @ts-expect-error LoadingState disallows children
    <LoadingState key="loading-bad">Custom child</LoadingState>,
    <LoadingState key="loading" data-test="ok" variant="spinner" lines={2} inline />,
    // @ts-expect-error ErrorState fixes tone to critical
    <ErrorState key="error-bad" tone="info" description="Oops" />,
    // @ts-expect-error ErrorState disallows children
    <ErrorState key="error-bad-children" description="Oops">
      Body
    </ErrorState>,
    <ErrorState key="error" data-test="ok" description="Timed out" errorCode="E_TIMEOUT" />,
    // @ts-expect-error Accordion disallows children
    <Accordion key="accordion-bad" items={[]}>
      Body
    </Accordion>,
    <Accordion
      key="accordion"
      data-test="ok"
      type="single"
      items={[{ id: "a", title: "One", content: "Body" }]}
    />,
    <ActionMenu
      key="action-menu-bad"
      items={[
        {
          id: "bad",
          label: "Bad",
          // @ts-expect-error ActionMenuItem restricts tone to default | critical
          tone: "danger",
          onSelect: () => {},
        },
      ]}
    />,
    // @ts-expect-error ActionMenu disallows children
    <ActionMenu key="action-menu-bad-children" items={[]}>
      Body
    </ActionMenu>,
    <ActionMenu key="action-menu" items={[{ id: "run", label: "Run", onSelect: () => {} }]} />,
    // @ts-expect-error FormDialog locks role to dialog
    <FormDialog key="form-dialog-bad" role="alertdialog" title="Edit" onSubmit={() => {}}>
      Field
    </FormDialog>,
    <FormDialog
      key="form-dialog"
      data-test="ok"
      open={false}
      title="Edit item"
      submitVariant="critical"
      onSubmit={() => {}}
    >
      Field
    </FormDialog>,
    // @ts-expect-error ResponsiveSheet restricts presentation union
    <ResponsiveSheet key="sheet-bad" presentation="modal" title="Inspect">
      Body
    </ResponsiveSheet>,
    // @ts-expect-error ResponsiveSheet locks role
    <ResponsiveSheet key="sheet-bad-role" role="alertdialog" title="Inspect">
      Body
    </ResponsiveSheet>,
    <ResponsiveSheet key="sheet" data-test="ok" open={false} presentation="drawer" title="Inspect">
      Body
    </ResponsiveSheet>,
    // @ts-expect-error Combobox multiple value requires array, not string
    <Combobox key="combo-bad" label="Tags" selectionMode="multiple" value="one" />,
    // @ts-expect-error Combobox single value rejects string array
    <Combobox key="combo-bad-single" label="Tag" value={["one"]} />,
    // @ts-expect-error Combobox disallows children
    <Combobox key="combo-bad-children" label="Tag">
      Extra
    </Combobox>,
    <Combobox
      key="combo"
      data-test="ok"
      label="Member"
      options={[{ value: "a", label: "Alice" }]}
      value="a"
      onValueChange={() => {}}
    />,
    // @ts-expect-error CommandPalette disallows children
    <CommandPalette key="palette-bad" commands={[]}>
      Extra
    </CommandPalette>,
    // @ts-expect-error CommandPalette locks role
    <CommandPalette key="palette-bad-role" role="dialog" commands={[]} />,
    <CommandPalette
      key="palette"
      data-test="ok"
      open={false}
      shortcut={["Meta+K", "Control+K"]}
      commands={[{ id: "go", label: "Go", onSelect: () => {} }]}
    />,
    // @ts-expect-error FileUpload disallows children
    <FileUpload key="upload-bad" files={[]}>
      Extra
    </FileUpload>,
    <FileUpload key="upload" data-test="ok" files={[]} accept=".pdf" maxFiles={2} />,
    // @ts-expect-error Button requires children
    <Button key="btn-no-children" variant="primary" />,
    // @ts-expect-error Button render mode rejects native button type prop
    <Button key="btn-render-type" render={(p) => <a {...p} href="/docs" />} type="submit">
      Docs
    </Button>,
    // @ts-expect-error Grid rejects simultaneous columns and minItemSize
    <Grid key="grid-both" columns={2} minItemSize="10rem">
      <div />
    </Grid>,
    // @ts-expect-error Grid columns requires number
    <Grid key="grid-str-col" columns="1fr 1fr">
      <div />
    </Grid>,
    // @ts-expect-error Stack restricts gap union
    <Stack key="stack-bad-gap" gap="huge">
      <div />
    </Stack>,
    // @ts-expect-error Card restricts padding union
    <Card key="card-bad-pad" padding="huge">
      Body
    </Card>,
    <Link key="link-ext" href="https://giwa.omsoo.design" external>
      Docs
    </Link>,
    <Separator key="sep-dec" decorative />,
    <ScrollArea key="scroll-ok" axis="block" focusable>
      <div />
    </ScrollArea>,
  ];
}
