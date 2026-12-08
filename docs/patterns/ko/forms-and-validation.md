# 폼과 유효성 검증

다중 섹션 폼, 인라인 도움말, 접근 가능한 오류 검증, 단일 기본 제출 버튼 배치 패턴입니다.

## 해부 구조 (Anatomy)

1. **페이지 헤더**: `<PageHeader>`가 작업 맥락과 현재 상태를 제시합니다.
2. **오류 요약(제출 실패 시)**: 상단 `<Banner tone="critical" title={...} description={...} />`로 수정이 필요한 항목을 즉시 알립니다.
3. **섹션 그룹**: 하나 이상의 `<FormSection>`(`<fieldset>` + `<legend>`)으로 관련 입력을 `--giwa-layout-section` 간격으로 나눕니다.
4. **입력 필드**: `<FormField>`가 레이블, 설명, 입력 컨트롤(`TextInput` / `Textarea` / `Select`), 인라인 오류 메시지를 연결합니다.
5. **하단 액션 바**: `<FormActions>`로 보조 액션과 단일 기본 제출 버튼을 정렬합니다.

## 구성 컴포넌트 (Components)

- `Form` (`@tounsoo/giwa`) — 유효성 검증과 오류 요약, 초기화를 지원하는 폼 컨테이너
- `FormSection` (`@tounsoo/giwa`) — `<fieldset>` 기반 폼 섹션
- `FormField` (`@tounsoo/giwa`) — 레이블, 설명, 필수 표시, 오류 자동 연결 래퍼
- `FormActions` (`@tounsoo/giwa`) — 단일 기본 액션 규칙을 따르는 액션 정렬
- `Banner` (`@tounsoo/giwa`) — 제출 실패 시 상단 오류 요약을 알리는 `role="alert"` 배너
- `TextInput`, `Textarea`, `Select`, `Button`, `Stack`, `StatusBadge`, `PageHeader`, `GiwaProvider` (`@tounsoo/giwa`)

## 마이크로카피 (Microcopy)

- 레이블은 간결한 명사구로 작성합니다("용어 원문", "한국어 번역").
- 설명 문구는 레이블을 반복하지 말고 형식 제약이나 적용 범위를 안내합니다.
- 오류 메시지는 원인과 해결 방법을 함께 제시합니다("게시 전에 한국어 번역을 입력하세요.").
- 제출 버튼은 "확인" 대신 구체적 동사를 사용합니다("용어 저장", "설정 게시").

## 접근성 (Accessibility)

- `<FormField>`가 `htmlFor`, `aria-describedby`, `aria-invalid`를 자동으로 연결합니다.
- 상단 오류 요약 `<Banner tone="critical">`은 `role="alert"`를 통해 스크린 리더에 즉시 전달됩니다.
- 키보드 `Enter` 제출 시 불필요한 포커스 이동 없이 오류를 검증합니다.

## 반응형 동작 (Responsive behavior)

- 입력 필드는 읽기 편한 단일 열 세로 스택으로 정렬됩니다.
- 좁은 화면에서는 `<FormActions>` 버튼이 자연스럽게 줄바꿈되며 기본 제출 버튼의 위계가 유지됩니다.

## 권장 / 금지 사항 (Do / Don't)

- **권장 (Do)**: 하나의 `<Form>` 안에 `variant="primary"` / `type="submit"` 버튼은 정확히 하나만 둡니다 (`giwa/single-primary-action`).
- **권장 (Do)**: 초기화(Reset) 버튼에는 `type="reset"`(또는 `formRef.current?.reset()` 호출)을 사용해 `<Form>`의 내부 `aria-invalid` 상태를 함께 초기화합니다.
- **권장 (Do)**: 관련 필드는 `<div>` 테두리 대신 `<FormSection>`으로 묶습니다.
- **금지 (Don't)**: `<Field.Group>` + `<Label.Root>` + `<Field.Root>`를 직접 조합하지 않습니다 (`giwa/no-raw-todae-primitive`).
- **금지 (Don't)**: 같은 폼 안에 두 개 이상의 기본 액션(`variant="primary"`)을 배치하지 않습니다.
