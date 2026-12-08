import { Alert, Button, Field, Form, Stack } from "@tounsoo/todae";
import { useState, type FormEvent } from "react";
import {
  FormActions,
  FormField,
  FormSection,
  GiwaProvider,
  PageHeader,
  StatusBadge,
  type GiwaLocale,
} from "../index";

export interface FormsAndValidationExampleProps {
  readonly locale?: GiwaLocale;
}

const COPY = {
  en: {
    title: "Glossary Entry",
    description: "Add or update approved liturgical translation terminology.",
    sectionLegend: "Term Details",
    sectionDesc: "Entries sync across live captions immediately after saving.",
    termLabel: "Source term",
    termDesc: "Exact English word or phrase as spoken.",
    translationLabel: "Korean translation",
    notesLabel: "Editorial note",
    termError: "Enter a source term before saving.",
    translationError: "Enter a Korean translation before saving.",
    summaryTitle: "Fix the highlighted fields",
    summaryBody: "Required glossary fields are missing.",
    savedStatus: "Saved to glossary",
    cancel: "Reset",
    submit: "Save entry",
  },
  ko: {
    title: "용어집 항목",
    description: "승인된 설교 번역 표준 용어를 등록하거나 수정합니다.",
    sectionLegend: "용어 정보",
    sectionDesc: "저장 즉시 실시간 자막 번역기에 반영됩니다.",
    termLabel: "원문 용어",
    termDesc: "설교에서 발화되는 영어 원문 표현입니다.",
    translationLabel: "한국어 번역",
    notesLabel: "검수 메모",
    termError: "저장하기 전에 원문 용어를 입력하세요.",
    translationError: "저장하기 전에 한국어 번역을 입력하세요.",
    summaryTitle: "입력 오류를 확인해 주세요",
    summaryBody: "필수 용어 항목이 비어 있습니다.",
    savedStatus: "용어집에 저장됨",
    cancel: "초기화",
    submit: "항목 저장",
  },
} as const;

export function FormsAndValidationExample({ locale = "en" }: FormsAndValidationExampleProps) {
  const t = COPY[locale];
  const [term, setTerm] = useState("Justification");
  const [translation, setTranslation] = useState("의화");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);

  const termError = submitted && term.trim().length === 0 ? t.termError : undefined;
  const translationError =
    submitted && translation.trim().length === 0 ? t.translationError : undefined;
  const hasErrors = Boolean(termError || translationError);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (term.trim().length > 0 && translation.trim().length > 0) {
      setSaved(true);
    } else {
      setSaved(false);
    }
  }

  function handleReset() {
    setTerm("");
    setTranslation("");
    setNotes("");
    setSubmitted(false);
    setSaved(false);
  }

  return (
    <GiwaProvider locale={locale}>
      <main>
        <PageHeader
          title={t.title}
          description={t.description}
          actions={saved ? <StatusBadge status="success">{t.savedStatus}</StatusBadge> : null}
        />
        <Stack.Root gap="spacious">
          {hasErrors ? (
            <Alert.Root tone="critical">
              <Alert.Title>{t.summaryTitle}</Alert.Title>
              <Alert.Description>{t.summaryBody}</Alert.Description>
            </Alert.Root>
          ) : null}

          <Form.Root onSubmit={handleSubmit}>
            <FormSection legend={t.sectionLegend} description={t.sectionDesc}>
              <FormField label={t.termLabel} description={t.termDesc} error={termError}>
                <Field.TextInput
                  aria-required="true"
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                />
              </FormField>

              <FormField label={t.translationLabel} error={translationError}>
                <Field.TextInput
                  aria-required="true"
                  value={translation}
                  onChange={(event) => setTranslation(event.target.value)}
                />
              </FormField>

              <FormField label={t.notesLabel}>
                <Field.Textarea
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </FormField>
            </FormSection>

            <FormActions
              secondary={
                <Button.Root type="button" variant="secondary" onClick={handleReset}>
                  {t.cancel}
                </Button.Root>
              }
              primary={
                <Button.Root type="submit" formNoValidate variant="primary">
                  {t.submit}
                </Button.Root>
              }
            />
          </Form.Root>
        </Stack.Root>
      </main>
    </GiwaProvider>
  );
}
