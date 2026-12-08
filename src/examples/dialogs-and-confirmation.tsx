import { Button, Stack } from "@tounsoo/todae";
import { useState } from "react";
import {
  ConfirmDialog,
  createGiwaToaster,
  GiwaProvider,
  PageHeader,
  Text,
  Toaster,
  type GiwaLocale,
} from "../index";

export interface DialogsAndConfirmationExampleProps {
  readonly locale?: GiwaLocale;
}

const dialogPatternToaster = createGiwaToaster();

const COPY = {
  en: {
    pageTitle: "Workspace Danger Zone",
    pageDescription: "Irreversible operations require explicit confirmation before running.",
    trigger: "Delete sermon archive",
    dialogTitle: "Delete sermon archive?",
    dialogDescription:
      "All translated segments and glossary overrides will be permanently removed.",
    confirmLabel: "Delete archive",
    deletedNotice: "Archive queued for deletion.",
    archivedStatus: "Archive deleted cleanly.",
  },
  ko: {
    pageTitle: "작업공간 위험 작업",
    pageDescription: "되돌릴 수 없는 작업은 실행 전에 명시적 확인을 거칩니다.",
    trigger: "설교 아카이브 삭제",
    dialogTitle: "설교 아카이브를 삭제할까요?",
    dialogDescription: "모든 번역 문단과 용어집 재정의 기록이 영구 삭제됩니다.",
    confirmLabel: "아카이브 삭제",
    deletedNotice: "아카이브 삭제를 처리했습니다.",
    archivedStatus: "아카이브가 안전하게 삭제되었습니다.",
  },
} as const;

export function DialogsAndConfirmationExample({
  locale = "en",
}: DialogsAndConfirmationExampleProps) {
  const t = COPY[locale];
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);

  function handleConfirmDelete() {
    setOpen(false);
    setDeleted(true);
    dialogPatternToaster.add({
      tone: "success",
      title: t.deletedNotice,
    });
  }

  return (
    <GiwaProvider locale={locale}>
      <main>
        <PageHeader title={t.pageTitle} description={t.pageDescription} />
        <Stack.Root gap="normal">
          <Button.Root type="button" variant="critical" onClick={() => setOpen(true)}>
            {t.trigger}
          </Button.Root>
          {deleted ? <Text textRole="caption">{t.archivedStatus}</Text> : null}
        </Stack.Root>
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          title={t.dialogTitle}
          description={t.dialogDescription}
          confirmLabel={t.confirmLabel}
          confirmTone="critical"
          onConfirm={handleConfirmDelete}
        />
        <Toaster toaster={dialogPatternToaster} />
      </main>
    </GiwaProvider>
  );
}
