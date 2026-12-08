# 알림과 토스트

일시적 `<Toaster>` 알림, 지속형 인라인 `<Alert>` 배너, 상태 `<StatusBadge>`를 상황에 맞게 구분해 쓰는 피드백 패턴입니다.

## 해부 구조 (Anatomy)

1. **전역 토스트 영역**: `<GiwaProvider>` 내부에 공유 스토어 하나만 연결한 `<Toaster toaster={toaster} />`를 마운트합니다.
2. **비차단 완료 알림**: 저장·대기열 등록·실행 취소 가능 작업에는 토스트(`info`, `success`, `warning`, `critical`)를 사용합니다.
3. **인라인 경고 배너**: 사용자가 읽고 조치해야 하는 오류나 주의사항은 화면 내부 `<Alert.Root>`에 유지합니다.
4. **지속 상태 표시**: 객체의 현재 상태(`live`, `staging`, `blocked`, `draft`)는 `<StatusBadge>`로 나타냅니다.

## 구성 컴포넌트 (Components)

- `Toaster`, `createGiwaToaster` (`@tounsoo/giwa`) — 공유 토스트 스토어 및 다국어 닫기 레이블이 적용된 `Toast.Region`
- `StatusBadge`, `PageHeader`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)
- `Alert.Root`, `Button.Root`, `Stack.Root` (`@tounsoo/todae`)

## 마이크로카피 (Microcopy)

- 토스트 제목은 완료형으로 간결하게 씁니다("용어집이 저장되었습니다", "번역 동기화를 시작했습니다").
- 토스트 본문은 한 문장으로 제한하고, 긴 안내나 복구 절차는 인라인 `<Alert.Root>`에 둡니다.
- 토스트 액션 버튼(`actionLabel`)은 단일 동사를 사용합니다("실행 취소", "로그 보기").

## 접근성 (Accessibility)

- `<Toaster>`는 라이브 리전 알림과 `GiwaProvider`가 제공하는 다국어 닫기 버튼(`aria-label`)을 함께 제공합니다.
- 치명적 오류는 자동 사라지는 토스트가 아니라 `<Alert.Root tone="critical">`에 유지해 사용자가 놓치지 않게 합니다.
- `<StatusBadge>`는 색상뿐 아니라 명확한 한국어 상태 텍스트를 함께 표시합니다.

## 반응형 동작 (Responsive behavior)

- 데스크톱에서는 기본적으로 `bottom-end` 모서리에 겹쳐 표시되어 상단 내비게이션이나 입력 필드를 가리지 않습니다.
- 인라인 `<Alert.Root>`는 컨테이너 너비에 맞춰 유연하게 배치됩니다.

## 권장 / 금지 사항 (Do / Don't)

- **권장 (Do)**: `createGiwaToaster()`는 렌더링 함수 바깥에서 한 번만 생성해 재사용합니다.
- **권장 (Do)**: 화면 내 수정이 필요한 오류·경고는 인라인 `Alert.Root`로 남깁니다.
- **금지 (Don't)**: 컴포넌트 렌더 함수 내부에서 `createGiwaToaster()`를 매번 새로 생성하지 않습니다.
- **금지 (Don't)**: 자동 종료되는 토스트에 긴 설명문이나 필수 검증 체크리스트를 넣지 않습니다.
