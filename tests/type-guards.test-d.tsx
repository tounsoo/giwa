import { createRef, type ReactElement } from "react";
import {
  Accordion,
  ActionMenu,
  type Appearance,
  AppShell,
  Avatar,
  Badge,
  Banner,
  Breadcrumbs,
  Button,
  Card,
  Checkbox,
  Chip,
  Coachmark,
  Code,
  Combobox,
  type ComboboxCloseReason,
  type ComboboxFilterOptions,
  type ComboboxOption,
  CommandPalette,
  ConfirmDialog,
  createGiwaToaster,
  DataList,
  DataTable,
  type Density,
  Dialog,
  EmptyState,
  ErrorState,
  FileUpload,
  FilterBar,
  Form,
  FormDialog,
  GiwaProvider,
  Grid,
  IconButton,
  Kbd,
  Link,
  LoadingState,
  Meter,
  type Motion,
  Nav,
  NumberInput,
  OptionList,
  Pagination,
  Popover,
  type PopoverTriggerWire,
  Progress,
  RadioGroup,
  ResponsiveSheet,
  ScrollArea,
  Select,
  Separator,
  Slider,
  Stack,
  StatusBadge,
  Steps,
  type Strings,
  Switch,
  Tabs,
  Text,
  Textarea,
  TextInput,
  type ThemeColorValue,
  type ThemeDimensionValue,
  type ThemeFontFamilyValue,
  type ThemeLengthValue,
  type ThemeOverride,
  type ThemeShadowLayer,
  type ThemeShadowValue,
  Toaster,
  type ToastSwipeDirection,
  ToggleGroup,
  Tooltip,
  VisuallyHidden,
} from "../src/index";

export function verifyExportedContractTypes(
  strings: Strings,
  closeReason: ComboboxCloseReason,
  filterOptions: ComboboxFilterOptions,
  themeColor: ThemeColorValue,
  themeDimension: ThemeDimensionValue,
  themeFontFamily: ThemeFontFamilyValue,
  themeLength: ThemeLengthValue,
  themeShadowLayer: ThemeShadowLayer,
  themeShadow: ThemeShadowValue,
  swipeDirection: ToastSwipeDirection,
): {
  appearance: Appearance;
  density: Density;
  motion: Motion;
  override: ThemeOverride;
  option: ComboboxOption;
  strings: Strings;
  closeReason: ComboboxCloseReason;
  filterOptions: ComboboxFilterOptions;
  themeColor: ThemeColorValue;
  themeDimension: ThemeDimensionValue;
  themeFontFamily: ThemeFontFamilyValue;
  themeLength: ThemeLengthValue;
  themeShadowLayer: ThemeShadowLayer;
  themeShadow: ThemeShadowValue;
  swipeDirection: ToastSwipeDirection;
} {
  return {
    appearance: "light",
    density: "comfortable",
    motion: "standard",
    override: {},
    option: { value: "a", label: "A" },
    strings,
    closeReason,
    filterOptions,
    themeColor,
    themeDimension,
    themeFontFamily,
    themeLength,
    themeShadowLayer,
    themeShadow,
    swipeDirection,
  };
}

const icon = <span aria-hidden="true">*</span>;
const dummyRef = createRef<HTMLElement>();
const dummyToaster = createGiwaToaster();

export function verifyBannedProps(): ReactElement[] {
  return [
    // @ts-expect-error Toaster rejects unsupported swipeDirection values
    <Toaster key="toast-swipe-invalid" toaster={dummyToaster} swipeDirection="diagonal" />,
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
    <GiwaProvider
      key="11"
      overrides={{
        // @ts-expect-error Shadow overrides require ThemeShadowValue, not ThemeColorValue
        "giwa.shadow.raised": { colorSpace: "oklch", components: [0.2, 0.015, 258] },
      }}
    >
      Content
    </GiwaProvider>,
    <GiwaProvider
      key="12"
      overrides={{
        // @ts-expect-error Duration overrides require ThemeDurationValue, not number
        "giwa.motion.duration.fast": 140,
      }}
    >
      Content
    </GiwaProvider>,
    <GiwaProvider
      key="13"
      overrides={{
        // @ts-expect-error Easing overrides require ThemeCubicBezierValue or ThemeLinearEasingValue, not string
        "giwa.motion.easing.exit": "ease-out",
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
        "giwa.motion.duration.fast": { value: 140, unit: "ms" },
        "giwa.motion.easing.exit": [0.23, 1, 0.32, 1],
        "giwa.motion.press-scale": 0.97,
        "giwa.radius.lg": { value: 1, unit: "rem" },
        "giwa.shadow.raised": {
          color: { colorSpace: "oklch", components: [0.2, 0.015, 258], alpha: 0.08 },
          offsetX: { value: 0, unit: "px" },
          offsetY: { value: 4, unit: "px" },
          blur: { value: 12, unit: "px" },
          spread: { value: -2, unit: "px" },
        },
        "giwa.surface.chrome": { colorSpace: "oklch", components: [1, 0, 0], alpha: 0.78 },
        "giwa.type.caption.tracking": { value: 0.01, unit: "rem" },
        "font.letter-spacing.display": { value: -0.025, unit: "rem" },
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
    <Form key="form-ok" showSummary summaryTitle="Fix errors">
      <div />
    </Form>,
    // @ts-expect-error TextInput rejects type="number" in favor of NumberInput
    <TextInput key="ti-num" type="number" value="" />,
    <TextInput key="ti-ok" type="email" value="" showCounter maxLength={40} />,
    <Textarea key="ta-ok" value="" autoGrow showCounter maxLength={100} />,
    // @ts-expect-error Select rejects simultaneous options and children
    <Select key="sel-both" value="a" options={[{ value: "a", label: "A" }]}>
      <option value="b">B</option>
    </Select>,
    // @ts-expect-error Select requires either options or children
    <Select key="sel-empty" value="a" />,
    <Select
      key="sel-ok"
      value="a"
      placeholder="Pick one"
      options={[{ value: "a", label: "Option A", group: "Group" }]}
    />,
    <NumberInput key="num-ok" value={10} min={0} max={20} stepButtons />,
    <Checkbox key="chk-ok" indeterminate description="Helper copy">
      Agree
    </Checkbox>,
    <Switch key="sw-ok" defaultChecked description="Auto behavior">
      Enable
    </Switch>,
    // @ts-expect-error RadioGroup requires label, aria-label, or aria-labelledby
    <RadioGroup key="rg-noname" options={[{ value: "a", label: "A" }]} />,
    // @ts-expect-error RadioGroup disallows children
    <RadioGroup key="rg-children" aria-label="Choice" options={[{ value: "a", label: "A" }]}>
      Extra
    </RadioGroup>,
    <RadioGroup key="rg-ok" label="Audio source" options={[{ value: "a", label: "Mic" }]} />,
    // @ts-expect-error RadioGroup rejects boolean false label
    <RadioGroup key="rg-false" label={false} options={[{ value: "a", label: "Mic" }]} />,
    // @ts-expect-error Slider range mode rejects scalar value
    <Slider key="sl-rangescalar" mode="range" startLabel="Min" endLabel="Max" value={10} />,
    // @ts-expect-error Slider range mode requires startLabel and endLabel
    <Slider key="sl-nolabels" mode="range" value={[10, 50]} />,
    // @ts-expect-error Slider single mode rejects tuple range value
    <Slider key="sl-singleobj" aria-label="Level" value={[10, 50]} />,
    // @ts-expect-error Slider single mode bans startValueText
    <Slider key="sl-svt" aria-label="Level" value={10} startValueText={() => "10"} />,
    // @ts-expect-error TextInput rejects stepButtons
    <TextInput key="ti-step" value="" stepButtons />,
    // @ts-expect-error NumberInput rejects showCounter
    <NumberInput key="num-counter" value={1} showCounter />,
    <Slider
      key="sl-single-ok"
      aria-label="Level"
      value={25}
      onValueChange={(next) => {
        const expectNum = (n: number) => n;
        expectNum(next);
      }}
    />,
    <Slider
      key="sl-range-ok"
      mode="range"
      startLabel="Minimum"
      endLabel="Maximum"
      value={[10, 50]}
      onValueChange={(band) => {
        const expectStart = (n: number) => n;
        expectStart(band[0]);
      }}
    />,
    // @ts-expect-error ToggleGroup requires aria-label or aria-labelledby
    <ToggleGroup key="tg-noname" items={[{ value: "a", label: "A" }]} />,
    // @ts-expect-error ToggleGroup icon-only item requires aria-label
    <ToggleGroup key="tg-no-item-label" aria-label="View" items={[{ value: "a", icon }]} />,
    // @ts-expect-error ToggleGroup disallows children
    <ToggleGroup key="tg-children" aria-label="View" items={[{ value: "a", label: "A" }]}>
      Extra
    </ToggleGroup>,
    // @ts-expect-error ToggleGroup multiple mode requires readonly string[] value, not string
    <ToggleGroup
      key="tg-multistr"
      aria-label="View"
      selectionMode="multiple"
      value="a"
      items={[{ value: "a", label: "A" }]}
    />,
    // @ts-expect-error ToggleGroup single mode rejects string[] value
    <ToggleGroup
      key="tg-singlearr"
      aria-label="View"
      selectionMode="single"
      value={["a"]}
      items={[{ value: "a", label: "A" }]}
    />,
    <ToggleGroup
      key="tg-single-cb"
      aria-label="View"
      value="a"
      onValueChange={(next) => {
        const checkSingle = (v: string | null) => v;
        checkSingle(next);
      }}
      items={[{ value: "a", icon, "aria-label": "Grid" }]}
    />,
    <ToggleGroup
      key="tg-multi-cb"
      aria-label="View"
      selectionMode="multiple"
      value={["a"]}
      onValueChange={(next) => {
        const checkMulti = (v: string[]) => v;
        checkMulti(next);
      }}
      items={[{ value: "a", label: "All" }]}
    />,
    // @ts-expect-error OptionList requires aria-label or aria-labelledby
    <OptionList key="ol-noname" options={[{ value: "a", label: "A" }]} />,
    // @ts-expect-error OptionList disallows children
    <OptionList key="ol-children" aria-label="Scope" options={[{ value: "a", label: "A" }]}>
      Extra
    </OptionList>,
    // @ts-expect-error OptionList multiple mode requires readonly string[] value, not string
    <OptionList
      key="ol-multistr"
      aria-label="Scope"
      selectionMode="multiple"
      value="a"
      options={[{ value: "a", label: "A" }]}
    />,
    // @ts-expect-error OptionList single mode rejects string[] value
    <OptionList
      key="ol-singlearr"
      aria-label="Scope"
      selectionMode="single"
      value={["a"]}
      options={[{ value: "a", label: "A" }]}
    />,
    <OptionList
      key="ol-single-cb"
      aria-label="Scope"
      selectionMode="single"
      value="a"
      onValueChange={(next) => {
        const checkSingle = (v: string) => v;
        checkSingle(next);
      }}
      options={[{ value: "a", label: "All" }]}
    />,
    <OptionList
      key="ol-multi-cb"
      aria-label="Scope"
      selectionMode="multiple"
      value={["a"]}
      onValueChange={(next) => {
        const checkMulti = (v: string[]) => v;
        checkMulti(next);
      }}
      options={[{ value: "a", label: "All" }]}
    />,
    // Wave 3 type guards
    // @ts-expect-error Tabs rejects simultaneous value and defaultValue
    <Tabs
      key="tabs-both"
      value="a"
      defaultValue="a"
      onValueChange={() => {}}
      items={[{ value: "a", label: "A", content: "Body" }]}
    />,
    // @ts-expect-error Tabs disallows children
    <Tabs key="tabs-children" items={[{ value: "a", label: "A", content: "Body" }]}>
      Extra
    </Tabs>,
    // @ts-expect-error Tabs value requires onValueChange
    <Tabs
      key="tabs-controlled-no-cb"
      value="a"
      items={[{ value: "a", label: "A", content: "Body" }]}
    />,
    // @ts-expect-error Tabs rejects simultaneous listLabel and listLabelledBy
    <Tabs
      key="tabs-both-labels"
      listLabel="Views"
      listLabelledBy="heading-id"
      items={[{ value: "a", label: "A", content: "Body" }]}
    />,
    <Tabs key="tabs-ok" listLabel="Views" items={[{ value: "a", label: "A", content: "Body" }]} />,
    // @ts-expect-error Breadcrumbs disallows children
    <Breadcrumbs key="bc-children" items={[{ label: "Home" }]}>
      Extra
    </Breadcrumbs>,
    <Breadcrumbs key="bc-ok" items={[{ label: "Home", href: "/" }, { label: "Current" }]} />,
    // @ts-expect-error Pagination disallows children
    <Pagination key="pg-children" page={1} totalPages={5} onPageChange={() => {}}>
      Extra
    </Pagination>,
    <Pagination key="pg-ok" page={1} totalPages={5} onPageChange={() => {}} />,
    // @ts-expect-error Nav rejects simultaneous groups and items
    <Nav
      key="nav-both"
      groups={[{ id: "g", items: [{ id: "i", label: "Item", href: "#i" }] }]}
      items={[{ id: "i", label: "Item", href: "#i" }]}
    />,
    // @ts-expect-error Nav disallows children
    <Nav key="nav-children" items={[{ id: "i", label: "Item", href: "#i" }]}>
      Extra
    </Nav>,
    // @ts-expect-error Nav leaf item requires href, onSelect, onClick, or render
    <Nav key="nav-dead-leaf" items={[{ id: "dead", label: "Dead" }]} />,
    // @ts-expect-error Nav actionless branch requires at least one child item
    <Nav key="nav-empty-branch" items={[{ id: "empty", label: "Section", children: [] }]} />,
    <Nav key="nav-ok" items={[{ id: "i", label: "Item", href: "#i", current: true }]} />,
    // @ts-expect-error Dialog locks role to dialog and rejects alertdialog
    <Dialog key="dlg-role" role="alertdialog" title="Details">
      Body
    </Dialog>,
    <Dialog key="dlg-ok" open={false} title="Details">
      Body
    </Dialog>,
    // @ts-expect-error Popover rejects simultaneous triggerLabel and renderTrigger
    <Popover
      key="pop-both-trigger"
      triggerLabel="Open"
      renderTrigger={(wire: PopoverTriggerWire) => <button {...wire}>Open</button>}
      title="Info"
    >
      Body
    </Popover>,
    // @ts-expect-error Popover requires title, aria-label, or aria-labelledby
    <Popover key="pop-noname" triggerLabel="Open">
      Body
    </Popover>,
    // @ts-expect-error Popover rejects simultaneous title and aria-label
    <Popover key="pop-title-label" triggerLabel="Open" title="Info" aria-label="Info">
      Body
    </Popover>,
    // @ts-expect-error Popover rejects simultaneous aria-label and aria-labelledby
    <Popover
      key="pop-label-labelledby"
      triggerLabel="Open"
      aria-label="Info"
      aria-labelledby="info-heading"
    >
      Body
    </Popover>,
    // @ts-expect-error Popover locks role
    <Popover key="pop-role" triggerLabel="Open" title="Info" role="alertdialog">
      Body
    </Popover>,
    <Popover key="pop-ok" triggerLabel="Open" title="Info">
      Body
    </Popover>,
    // @ts-expect-error Tooltip interactive={true} requires aria-label or aria-labelledby
    <Tooltip key="tip-int-noname" interactive content="Help">
      {(wire) => <button {...wire}>Help</button>}
    </Tooltip>,
    // @ts-expect-error Tooltip non-interactive disallows aria-label
    <Tooltip key="tip-nonint-name" aria-label="Help" content="Help">
      {(wire) => <button {...wire}>Help</button>}
    </Tooltip>,
    // @ts-expect-error Tooltip disallows hidden prop
    <Tooltip key="tip-hidden" hidden={false} content="Help">
      {(wire) => <button {...wire}>Help</button>}
    </Tooltip>,
    <Tooltip key="tip-ok" content="Help">
      {(wire) => <button {...wire}>Help</button>}
    </Tooltip>,
    <Tooltip key="tip-int-ok" interactive aria-label="Help tip" content="Help">
      {(wire) => <button {...wire}>Help</button>}
    </Tooltip>,
    <Coachmark key="coach-ok" targetRef={dummyRef} title="Tip" description="Guide" open={false} />,
    <Badge key="badge-ok" tone="neutral">
      v1
    </Badge>,
    // @ts-expect-error Avatar disallows children
    <Avatar key="avatar-children" label="Ada">
      Ada
    </Avatar>,
    <Avatar key="avatar-ok" label="Ada" />,
    // @ts-expect-error Chip requires string children
    <Chip key="chip-element">{<span>Filter</span>}</Chip>,
    <Chip key="chip-ok" onRemove={() => {}}>
      Filter
    </Chip>,
    // @ts-expect-error Progress requires label, aria-label, or aria-labelledby
    <Progress key="prog-noname" value={50} />,
    // @ts-expect-error Progress disallows children
    <Progress key="prog-children" aria-label="Progress" value={50}>
      50%
    </Progress>,
    <Progress key="prog-ok" label="Upload" value={50} max={100} />,
    // @ts-expect-error Meter requires label, aria-label, or aria-labelledby
    <Meter key="meter-noname" value={50} />,
    // @ts-expect-error Meter requires numeric value
    <Meter key="meter-novalue" aria-label="Usage" />,
    // @ts-expect-error Meter disallows children
    <Meter key="meter-children" label="Usage" value={50} max={100}>
      50%
    </Meter>,
    <Meter key="meter-ok" label="Usage" value={50} max={100} />,
    // @ts-expect-error DataList disallows children
    <DataList key="dl-children" items={[{ term: "Key", details: "Val" }]}>
      Extra
    </DataList>,
    <DataList key="dl-ok" items={[{ term: "Key", details: "Val" }]} />,
    // @ts-expect-error Steps disallows children
    <Steps key="steps-children" steps={[{ label: "Start", status: "current" }]}>
      Extra
    </Steps>,
    <Steps key="steps-ok" steps={[{ label: "Start", status: "current" }]} />,
    <Code key="code-ok">giwa doctor</Code>,
    <Kbd key="kbd-ok">Esc</Kbd>,
    <VisuallyHidden key="vh-ok" focusable>
      Skip link
    </VisuallyHidden>,
  ];
}
