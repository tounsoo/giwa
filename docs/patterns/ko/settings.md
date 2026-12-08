# 설정

그룹화된 섹션, 텍스트·선택 입력, 토글 스위치, 단일 기본 저장 버튼, 분리된 위험 작업 구역을 결합한 설정 화면 패턴입니다.

## 해부 구조 (Anatomy)

1. **페이지 헤더**: `<PageHeader>`가 설정 제목과 현재 저장 상태를 `<StatusBadge>`로 표시합니다.
2. **섹션별 설정 폼**: `<Form.Root onSubmit={...}>` 내부에 작업공간 기본 정보(`<FormField>` + `<Field.TextInput>` / `<Field.Select>`)와 자막 자동화 스위치(`<Switch.Root>`)를 `<FormSection>`으로 구분합니다.
3. **폼 액션 푸터**: `<FormActions>`에 단 하나의 기본 저장 버튼(`Save settings` / `설정 저장`)과 보조 초기화 버튼(`Reset defaults` / `기본값 복원`)을 배치합니다.
4. **위험 작업 구역**: 폼 외부 `<Card>`에 분리 배치해 `<ConfirmDialog confirmTone="critical">`과 `<Toaster>` 알림으로 보호합니다.

## 구성 컴포넌트 (Components)

- `FormSection`, `FormField`, `FormActions`, `ConfirmDialog`, `Toaster`, `createGiwaToaster` (`@tounsoo/giwa`)
- `Card`, `Button`, `Stack`, `PageHeader`, `StatusBadge`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)
- `Form`, `Field.TextInput`, `Field.Select`, `Switch`, `Alert` (`@tounsoo/giwa` 재내보내기 프리미티브)

## 마이크로카피 (Microcopy)

- 각 `<FormSection>`의 `legend`는 도메인 단위로 명확히 작성합니다("작업공간 기본 정보", "실시간 자막 설정").
- `<Switch.Root>` 라벨은 켜고 끄는 동작의 결과를 즉각 이해할 수 있는 동사구로 적습니다.
- 위험 작업 안내와 확인 대화상자에는 `confirmTone="critical"`을 반드시 지정합니다.

## 접근성 (Accessibility)

- `<FormSection>`은 `<fieldset>`과 `<legend>`로 관련 컨트롤의 그룹 맥락을 전달합니다.
- `<Switch.Root>`는 자체 라벨 구조(`role="switch"`)를 사용하므로 `<FormField>`의 `<label>` 안에 중첩하지 않습니다.
- 제출 시 오류가 있으면 상단 `<Alert.Root>` 요약과 개별 `FormField error`를 동시에 제공합니다.

## 반응형 동작 (Responsive behavior)

- 입력 컨트롤과 스위치는 `<Stack gap="normal">`로 세로 배치되어 좁은 화면에서도 여백을 유지합니다.
- `<FormActions align="between">`이 취소 버튼과 기본 저장 버튼을 양쪽 끝에 안정적으로 배치합니다.

## 권장 / 금지 사항 (Do / Don't)

- **권장 (Do)**: 폼 하단 `<FormActions>`에는 기본 저장 버튼을 하나만 두고 파괴적 작업은 별도 위험 작업 카드로 분리합니다.
- **권장 (Do)**: 되돌릴 수 없는 설정 초기화는 `confirmTone="critical"` 확인 대화상자를 거칩니다.
- **금지 (Don't)**: `<Switch.Root>`를 `<FormField>` 안에 넣어 이중 `<label>`을 만들지 않습니다.
- **금지 (Don't)**: 설정 폼 저장 버튼 옆에 파괴적 삭제 액션을 직접 나란히 두지 않습니다.
