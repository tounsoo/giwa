# 온보딩

단계별 진행 표시(`Steps`), 맥락형 안내 풍선(`Coachmark`), 단계별 폼 설정을 결합한 초기 설정 온보딩 패턴입니다.

## 해부 구조 (Anatomy)

1. **페이지 헤더**: `<PageHeader>`가 초기 설정 안내와 `<StatusBadge>` 완료 상태를 표시합니다.
2. **단계 진행 표시**: `<Steps.Root variant="progress">`로 완료(`done`), 현재(`current`), 대기(`pending`) 단계를 순서 목록으로 보여줍니다.
3. **맥락 안내 코치마크**: `targetRef`에 연결된 `<Coachmark.Root>` 내부에 `<Coachmark.Title>`, `<Coachmark.Description>`, `<Coachmark.Footer>`, `<Coachmark.Close>`를 제공합니다.
4. **단계 입력과 이동**: `<FormSection>`·`<FormField>` 입력과 이전/다음(또는 완료) 단일 기본 버튼(`<FormActions>`)으로 구성합니다.

## 구성 컴포넌트 (Components)

- `PageHeader`, `FormSection`, `FormField`, `FormActions` (`@tounsoo/giwa`)
- `StatusBadge`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)
- `Steps`, `Coachmark`, `Field.TextInput`, `Button.Root`, `Stack.Root` (`@tounsoo/giwa` 재내보내기 프리미티브)

## 마이크로카피 (Microcopy)

- 각 `<Steps.Item>`은 한눈에 파악되는 행동 단위로 적습니다("송출실 연결", "표준 용어집 불러오기", "실시간 자막 시작").
- `<Coachmark.Description>`은 강조된 버튼을 왜 눌러야 하는지 한 문장으로 설명합니다.
- 마지막 단계에서는 주 버튼 문구를 "다음 단계"에서 "온보딩 완료"로 전환해 완결감을 줍니다.

## 접근성 (Accessibility)

- `<Steps.Root variant="progress">`는 시맨틱 `<ol>`/`<li>`와 현재 단계의 `aria-current="step"`을 자동 부여합니다.
- `<Coachmark.Root>`는 `Escape` 닫기와 포커스 복귀(`restoreFocusRef`)를 지원하므로 마운트를 유지한 채 `hidden={!tourOpen || undefined}`와 `aria-label`을 함께 지정하면 닫힌 상태에서 빈 다이얼로그 노드를 감추면서도 닫힘 시 포커스가 안전하게 복귀합니다.
- 사용자가 가이드를 닫더라도 본문 설정 입력과 다음 단계 이동이 막히지 않도록 합니다.

## 반응형 동작 (Responsive behavior)

- 진행 표시, 단계 입력 섹션, 액션 푸터가 `<Stack.Root gap="spacious">`로 세로 배치되어 좁은 화면에서도 안정적입니다.
- `<Coachmark.Root>`는 앵커 포지셔닝으로 화면 가장자리에 맞춰 자동 위치를 조정합니다.

## 권장 / 금지 사항 (Do / Don't)

- **권장 (Do)**: 사용자 온보딩 흐름에는 `Steps variant="progress"`를 사용합니다(`plan`은 자동 작업 로그용).
- **권장 (Do)**: 모든 코치마크에 `Coachmark.Title`, `Coachmark.Description`, `Coachmark.Close`를 함께 제공합니다.
- **금지 (Don't)**: 의도치 않은 투어 종료를 막기 위해 `dismissOnBackdrop`을 임의로 켜지 않습니다.
- **금지 (Don't)**: 단계 이동 푸터에 `variant="primary"` 버튼을 두 개 이상 두지 않습니다.
