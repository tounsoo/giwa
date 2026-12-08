import { Alert, Button, Skeleton, Stack } from "@tounsoo/todae";
import { useState } from "react";
import { EmptyState, GiwaProvider, PageHeader, StatusBadge, Text, type GiwaLocale } from "../index";

export type ViewLoadState = "empty" | "loading" | "error";

export interface EmptyLoadingErrorExampleProps {
  readonly locale?: GiwaLocale;
  readonly initialState?: ViewLoadState;
}

const COPY = {
  en: {
    title: "Transcript Queue",
    description: "Monitor incoming audio streams and recovery state transitions.",
    loadingLabel: "Loading queued sermons...",
    errorTitle: "Sync interrupted",
    errorDescription: "Unable to reach translation sync. Check your connection and retry.",
    retry: "Retry sync",
    emptyTitle: "No queued sermons",
    emptyDescription: "Upload a Sunday recording or clear active filters to begin translating.",
    emptyAction: "Upload recording",
    showEmpty: "Empty state",
    showLoading: "Loading state",
    showError: "Error state",
  },
  ko: {
    title: "번역 대기열",
    description: "수신 중인 설교 오디오와 상태 복구 흐름을 확인합니다.",
    loadingLabel: "대기열을 불러오는 중입니다...",
    errorTitle: "동기화 중단",
    errorDescription: "번역 동기화 서버에 연결할 수 없습니다. 잠시 후 다시 시도하세요.",
    retry: "다시 시도",
    emptyTitle: "대기 중인 설교가 없습니다",
    emptyDescription: "녹음 파일을 올리거나 활성 필터를 해제해 번역을 시작하세요.",
    emptyAction: "녹음 올리기",
    showEmpty: "빈 상태",
    showLoading: "로딩 상태",
    showError: "오류 상태",
  },
} as const;

export function EmptyLoadingErrorExample({
  locale = "en",
  initialState = "empty",
}: EmptyLoadingErrorExampleProps) {
  const t = COPY[locale];
  const [viewState, setViewState] = useState<ViewLoadState>(initialState);

  const statusBadge =
    viewState === "error" ? (
      <StatusBadge status="blocked" />
    ) : viewState === "loading" ? (
      <StatusBadge status="staging" />
    ) : (
      <StatusBadge status="draft" />
    );

  return (
    <GiwaProvider locale={locale}>
      <main>
        <PageHeader
          title={t.title}
          description={t.description}
          actions={
            <Stack.Root direction="row" gap="condensed">
              {statusBadge}
              <Button.Root type="button" variant="secondary" onClick={() => setViewState("empty")}>
                {t.showEmpty}
              </Button.Root>
              <Button.Root
                type="button"
                variant="secondary"
                onClick={() => setViewState("loading")}
              >
                {t.showLoading}
              </Button.Root>
              <Button.Root type="button" variant="secondary" onClick={() => setViewState("error")}>
                {t.showError}
              </Button.Root>
            </Stack.Root>
          }
        />

        {viewState === "loading" ? (
          <Stack.Root role="status" gap="normal" aria-busy="true" aria-label={t.loadingLabel}>
            <Text textRole="caption" tone="muted">
              {t.loadingLabel}
            </Text>
            <Skeleton.Root variant="pulse" aria-hidden="true">
              <span aria-hidden="true">Skeleton line 1</span>
            </Skeleton.Root>
            <Skeleton.Root variant="pulse" aria-hidden="true">
              <span aria-hidden="true">Skeleton line 2</span>
            </Skeleton.Root>
            <Skeleton.Root variant="pulse" aria-hidden="true">
              <span aria-hidden="true">Skeleton line 3</span>
            </Skeleton.Root>
          </Stack.Root>
        ) : null}

        {viewState === "error" ? (
          <Alert.Root tone="critical">
            <Alert.Title>{t.errorTitle}</Alert.Title>
            <Alert.Description>{t.errorDescription}</Alert.Description>
            <Alert.Actions>
              <Button.Root type="button" variant="secondary" onClick={() => setViewState("empty")}>
                {t.retry}
              </Button.Root>
            </Alert.Actions>
          </Alert.Root>
        ) : null}

        {viewState === "empty" ? (
          <EmptyState
            title={t.emptyTitle}
            description={t.emptyDescription}
            titleAs="h2"
            action={
              <Button.Root type="button" variant="primary" onClick={() => setViewState("loading")}>
                {t.emptyAction}
              </Button.Root>
            }
          />
        ) : null}
      </main>
    </GiwaProvider>
  );
}
