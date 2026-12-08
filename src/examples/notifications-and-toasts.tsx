import { Alert, Button, Stack } from "@tounsoo/todae";
import { useState } from "react";
import {
  createGiwaToaster,
  GiwaProvider,
  PageHeader,
  StatusBadge,
  Text,
  Toaster,
  type GiwaLocale,
} from "../index";

export interface NotificationsAndToastsExampleProps {
  readonly locale?: GiwaLocale;
}

const notificationsExampleToaster = createGiwaToaster();

const COPY = {
  en: {
    pageTitle: "Feedback & Notifications",
    pageDescription: "Balance ephemeral toasts with persistent alerts and status badges.",
    alertTitle: "Caption stream degraded",
    alertDescription: "Keep fallback audio routing active until packet loss recovers.",
    notifySuccess: "Notify glossary saved",
    toastTitle: "Glossary updated",
    toastDesc: "Changes are live for active rooms.",
    undoLabel: "Undo",
    undoNotice: "Glossary reverted.",
    bodyNote: "Use StatusBadge for persistent state and Alert for blockers requiring action.",
  },
  ko: {
    pageTitle: "피드백과 알림",
    pageDescription: "일시적 토스트 알림과 지속형 경고 배너, 상태 배지를 구분해 사용합니다.",
    alertTitle: "자막 스트림 지연 발생",
    alertDescription: "패킷 손실이 복구될 때까지 보조 오디오 경로를 유지하세요.",
    notifySuccess: "저장 완료 알림 보내기",
    toastTitle: "용어집이 업데이트되었습니다",
    toastDesc: "진행 중인 예배실에 즉시 반영됩니다.",
    undoLabel: "실행 취소",
    undoNotice: "용어집 변경을 되돌렸습니다.",
    bodyNote: "지속 상태는 StatusBadge로, 조치가 필요한 오류는 Alert로 표시하세요.",
  },
} as const;

export function NotificationsAndToastsExample({
  locale = "en",
}: NotificationsAndToastsExampleProps) {
  const t = COPY[locale];
  const [status, setStatus] = useState<"live" | "staging">("staging");

  function handleNotify() {
    setStatus("live");
    notificationsExampleToaster.add({
      tone: "success",
      title: t.toastTitle,
      description: t.toastDesc,
      actionLabel: t.undoLabel,
      onAction: () => {
        setStatus("staging");
        notificationsExampleToaster.add({ tone: "info", title: t.undoNotice });
      },
    });
  }

  return (
    <GiwaProvider locale={locale}>
      <main>
        <PageHeader
          title={t.pageTitle}
          description={t.pageDescription}
          actions={<StatusBadge status={status} />}
        />
        <Stack.Root gap="normal">
          <Alert.Root tone="warning">
            <Alert.Title>{t.alertTitle}</Alert.Title>
            <Alert.Description>{t.alertDescription}</Alert.Description>
          </Alert.Root>
          <Text textRole="body">{t.bodyNote}</Text>
          <Button.Root type="button" variant="primary" onClick={handleNotify}>
            {t.notifySuccess}
          </Button.Root>
        </Stack.Root>
        <Toaster toaster={notificationsExampleToaster} />
      </main>
    </GiwaProvider>
  );
}
