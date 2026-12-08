import { Alert, Button, Card, Field, Form, Stack, Switch } from "@tounsoo/todae";
import { useRef, useState, type FormEvent } from "react";
import {
  ConfirmDialog,
  createGiwaToaster,
  FormActions,
  FormField,
  FormSection,
  GiwaProvider,
  PageHeader,
  StatusBadge,
  Text,
  Toaster,
  type GiwaLocale,
} from "../index";

export interface SettingsExampleProps {
  readonly locale?: GiwaLocale;
}

const settingsToaster = createGiwaToaster();

const COPY = {
  en: {
    title: "Workspace Settings",
    description: "Manage room display name, default sermon language, and safety defaults.",
    identityLegend: "Workspace Identity",
    identityDesc: "Shown in shared staff views and exported transcript headers.",
    nameLabel: "Workspace name",
    nameError: "Workspace name cannot be empty.",
    langLabel: "Default target language",
    automationLegend: "Caption Automation",
    automationDesc: "Control how approved glossary updates publish to active rooms.",
    autoPublishLabel: "Auto-publish verified captions",
    auditLogLabel: "Record terminology audit log",
    errorTitle: "Review required settings",
    errorBody: "Fix highlighted fields before saving workspace preferences.",
    discard: "Reset defaults",
    save: "Save settings",
    savedToast: "Settings saved",
    dangerTitle: "Danger Zone",
    dangerDesc: "Clear cached room overrides back to organization defaults.",
    dangerTrigger: "Reset room cache",
    confirmTitle: "Reset cached room overrides?",
    confirmDesc: "This permanently clears temporary room glossary overrides.",
    confirmButton: "Reset cache",
    resetToast: "Room cache cleared",
  },
  ko: {
    title: "작업공간 설정",
    description: "방송실 이름, 기본 번역 언어 및 안전 기본값을 관리합니다.",
    identityLegend: "작업공간 기본 정보",
    identityDesc: "스태프 화면과 내보낸 설교 원고 상단에 표시됩니다.",
    nameLabel: "작업공간 이름",
    nameError: "작업공간 이름을 입력해 주세요.",
    langLabel: "기본 번역 언어",
    automationLegend: "자막 자동화",
    automationDesc: "검수된 용어 변경 사항의 실시간 송출 방식을 제어합니다.",
    autoPublishLabel: "검증된 자막 자동 게시",
    auditLogLabel: "용어 변경 감사 로그 기록",
    errorTitle: "설정 오류를 확인하세요",
    errorBody: "강조 표시된 필수 설정을 수정한 뒤 저장해 주세요.",
    discard: "기본값 복원",
    save: "설정 저장",
    savedToast: "설정이 저장되었습니다",
    dangerTitle: "위험 작업 구역",
    dangerDesc: "임시 저장된 예배실 용어 재정의를 기관 기본값으로 되돌립니다.",
    dangerTrigger: "예배실 캐시 초기화",
    confirmTitle: "예배실 임시 캐시를 초기화할까요?",
    confirmDesc: "모든 임시 예배실 용어 재정의가 영구 삭제됩니다.",
    confirmButton: "캐시 초기화",
    resetToast: "예배실 캐시가 초기화되었습니다",
  },
} as const;

export function SettingsExample({ locale = "en" }: SettingsExampleProps) {
  const t = COPY[locale];
  const [workspaceName, setWorkspaceName] = useState("Main Sanctuary");
  const [targetLang, setTargetLang] = useState("ko");
  const [autoPublish, setAutoPublish] = useState(true);
  const [auditLog, setAuditLog] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [savedStatus, setSavedStatus] = useState<"live" | "staging">("staging");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const dangerTriggerRef = useRef<HTMLButtonElement | null>(null);

  const nameError = submitted && workspaceName.trim().length === 0 ? t.nameError : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (workspaceName.trim().length === 0) return;
    setSavedStatus("live");
    settingsToaster.add({ tone: "success", title: t.savedToast });
  }

  function handleResetDefaults() {
    setWorkspaceName("Main Sanctuary");
    setTargetLang("ko");
    setAutoPublish(true);
    setAuditLog(true);
    setSubmitted(false);
    setSavedStatus("staging");
  }

  return (
    <GiwaProvider locale={locale}>
      <main>
        <PageHeader
          headingLevel="h1"
          title={t.title}
          description={t.description}
          actions={<StatusBadge status={savedStatus} />}
        />

        <Stack.Root gap="spacious">
          <Form.Root onSubmit={handleSubmit}>
            <Stack.Root gap="normal">
              {nameError ? (
                <Alert.Root tone="critical">
                  <Alert.Title>{t.errorTitle}</Alert.Title>
                  <Alert.Description>{t.errorBody}</Alert.Description>
                </Alert.Root>
              ) : null}

              <FormSection legend={t.identityLegend} description={t.identityDesc}>
                <FormField label={t.nameLabel} error={nameError} id="settings-workspace-name">
                  <Field.TextInput value={workspaceName} onValueChange={setWorkspaceName} />
                </FormField>

                <FormField label={t.langLabel} id="settings-target-lang">
                  <Field.Select value={targetLang} onValueChange={setTargetLang}>
                    <option value="ko">Korean (한국어)</option>
                    <option value="en">English</option>
                    <option value="es">Spanish (Español)</option>
                  </Field.Select>
                </FormField>
              </FormSection>

              <FormSection legend={t.automationLegend} description={t.automationDesc}>
                <Stack.Root gap="condensed">
                  <Switch.Root checked={autoPublish} onCheckedChange={setAutoPublish}>
                    {t.autoPublishLabel}
                  </Switch.Root>
                  <Switch.Root checked={auditLog} onCheckedChange={setAuditLog}>
                    {t.auditLogLabel}
                  </Switch.Root>
                </Stack.Root>
              </FormSection>

              <FormActions
                align="between"
                secondary={
                  <Button.Root type="button" variant="secondary" onClick={handleResetDefaults}>
                    {t.discard}
                  </Button.Root>
                }
                primary={
                  <Button.Root type="submit" variant="primary">
                    {t.save}
                  </Button.Root>
                }
              />
            </Stack.Root>
          </Form.Root>

          <Card.Root>
            <Card.Header>
              <Text textRole="title" as="h2">
                {t.dangerTitle}
              </Text>
            </Card.Header>
            <Card.Body>
              <Stack.Root gap="normal">
                <Text textRole="body">{t.dangerDesc}</Text>
                <Button.Root
                  ref={dangerTriggerRef}
                  type="button"
                  variant="critical"
                  onClick={() => setConfirmOpen(true)}
                >
                  {t.dangerTrigger}
                </Button.Root>
              </Stack.Root>
            </Card.Body>
          </Card.Root>
        </Stack.Root>

        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title={t.confirmTitle}
          description={t.confirmDesc}
          confirmLabel={t.confirmButton}
          confirmTone="critical"
          restoreFocusRef={dangerTriggerRef}
          onConfirm={() => {
            setConfirmOpen(false);
            setSavedStatus("staging");
            settingsToaster.add({ tone: "info", title: t.resetToast });
          }}
        />
        <Toaster toaster={settingsToaster} />
      </main>
    </GiwaProvider>
  );
}
