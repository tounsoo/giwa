import { Button, Coachmark, Field, Stack, Steps, type StepsStatus } from "@tounsoo/todae";
import { useRef, useState } from "react";
import {
  FormActions,
  FormField,
  FormSection,
  GiwaProvider,
  PageHeader,
  StatusBadge,
  Text,
  type GiwaLocale,
} from "../index";

export interface OnboardingExampleProps {
  readonly locale?: GiwaLocale;
}

const COPY = {
  en: {
    title: "Workspace Onboarding",
    description: "Complete three guided steps before opening live sermon translation.",
    steps: [
      { title: "Connect broadcast room", detail: "Name your primary audio/caption channel." },
      { title: "Assign glossary profile", detail: "Pick the baseline doctrinal vocabulary pack." },
      { title: "Launch rehearsal mode", detail: "Confirm staging stream before Sunday service." },
    ],
    tipTrigger: "Show guided tip",
    tipTitle: "Broadcast room tip",
    tipDescription: "Keep your room code short so interpreters can join on mobile quickly.",
    tipClose: "Got it",
    fieldLabels: ["Broadcast room name", "Glossary pack code", "Rehearsal confirmation note"],
    back: "Back",
    next: "Continue",
    finish: "Complete setup",
    doneMessage: "Onboarding complete — workspace is ready for live rehearsal.",
  },
  ko: {
    title: "작업공간 온보딩",
    description: "실시간 설교 번역을 시작하기 전 3단계 안내 설정을 완료합니다.",
    steps: [
      { title: "송출실 연결", detail: "기본 오디오·자막 채널 이름을 지정합니다." },
      { title: "표준 용어집 연결", detail: "기본 신학·목회 용어 묶음을 선택합니다." },
      { title: "리허설 모드 확인", detail: "주일 예배 전 스테이징 스트림을 점검합니다." },
    ],
    tipTrigger: "안내 팁 보기",
    tipTitle: "송출실 이름 안내",
    tipDescription: "모바일 통역자가 빠르게 찾을 수 있도록 간결한 채널 이름을 권장합니다.",
    tipClose: "확인했습니다",
    fieldLabels: ["송출실 채널 이름", "용어집 묶음 코드", "리허설 확인 메모"],
    back: "이전 단계",
    next: "다음 단계",
    finish: "온보딩 완료",
    doneMessage: "온보딩이 완료되었습니다 — 실시간 리허설 준비가 끝났습니다.",
  },
} as const;

export function OnboardingExample({ locale = "en" }: OnboardingExampleProps) {
  const t = COPY[locale];
  const [stepIndex, setStepIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [values, setValues] = useState<[string, string, string]>([
    "Main Sanctuary",
    "reformed-ko-en",
    "Audio check verified",
  ]);
  const [tourOpen, setTourOpen] = useState(false);
  const tipButtonRef = useRef<HTMLButtonElement | null>(null);

  const currentStep = t.steps[stepIndex] ?? t.steps[0];
  const currentFieldLabel = t.fieldLabels[stepIndex] ?? t.fieldLabels[0];
  const currentValue = values[stepIndex] ?? "";

  function updateCurrentValue(nextValue: string) {
    setValues((prev) => {
      const copy: [string, string, string] = [prev[0], prev[1], prev[2]];
      copy[stepIndex] = nextValue;
      return copy;
    });
  }

  function stepStatus(index: number): StepsStatus {
    if (completed || index < stepIndex) return "done";
    if (index === stepIndex) return "current";
    return "pending";
  }

  function handleAdvance() {
    if (stepIndex < t.steps.length - 1) {
      setStepIndex((prev) => prev + 1);
      return;
    }
    setCompleted(true);
  }

  return (
    <GiwaProvider locale={locale}>
      <main>
        <PageHeader
          headingLevel="h1"
          title={t.title}
          description={t.description}
          actions={<StatusBadge status={completed ? "live" : "staging"} />}
        />

        <Stack.Root gap="spacious">
          <Steps.Root variant="progress">
            {t.steps.map((step, index) => (
              <Steps.Item key={step.title} status={stepStatus(index)}>
                {step.title}
              </Steps.Item>
            ))}
          </Steps.Root>

          <FormSection legend={currentStep.title} description={currentStep.detail}>
            <Stack.Root gap="normal">
              <div>
                <Button.Root
                  ref={tipButtonRef}
                  type="button"
                  variant="secondary"
                  onClick={() => setTourOpen(true)}
                >
                  {t.tipTrigger}
                </Button.Root>
                <Coachmark.Root
                  open={tourOpen}
                  hidden={!tourOpen || undefined}
                  onOpenChange={(open) => setTourOpen(open)}
                  targetRef={tipButtonRef}
                  restoreFocusRef={tipButtonRef}
                  aria-label={t.tipTitle}
                >
                  <Coachmark.Title>{t.tipTitle}</Coachmark.Title>
                  <Coachmark.Description>{t.tipDescription}</Coachmark.Description>
                  <Coachmark.Footer>
                    <Coachmark.Close>{t.tipClose}</Coachmark.Close>
                  </Coachmark.Footer>
                </Coachmark.Root>
              </div>

              <FormField label={currentFieldLabel} id={`onboarding-step-${stepIndex}`}>
                <Field.TextInput value={currentValue} onValueChange={updateCurrentValue} />
              </FormField>

              {completed ? <Text textRole="body">{t.doneMessage}</Text> : null}
            </Stack.Root>
          </FormSection>

          <FormActions
            align="between"
            secondary={
              <Button.Root
                type="button"
                variant="secondary"
                disabled={stepIndex === 0}
                onClick={() => {
                  setCompleted(false);
                  setStepIndex((prev) => Math.max(0, prev - 1));
                }}
              >
                {t.back}
              </Button.Root>
            }
            primary={
              <Button.Root type="button" variant="primary" onClick={handleAdvance}>
                {stepIndex === t.steps.length - 1 ? t.finish : t.next}
              </Button.Root>
            }
          />
        </Stack.Root>
      </main>
    </GiwaProvider>
  );
}
