# 빈 상태 · 로딩 · 오류 상태

비동기 데이터 로딩, 오류 복구, 빈 컬렉션을 일관되게 처리하는 3가지 상태 패턴입니다.

## 해부 구조 (Anatomy)

1. **헤더 유지**: 로딩·오류·빈 상태 전환 중에도 `<PageHeader>`를 유지해 화면 문맥이 흔들리지 않게 합니다.
2. **로딩 상태**: `<LoadingState variant="skeleton" lines={3} aria-label={...} />`로 예상 콘텐츠 구조와 정중한 상태 알림을 제공합니다.
3. **오류 상태**: 인라인 `<ErrorState title="..." description="..." onRetry={...} />`로 실패 원인과 단일 재시도 액션(`다시 시도`)을 제공합니다.
4. **빈 상태**: `<EmptyState>`로 제목, 설명, 다음 행동 버튼을 안내합니다.

## 구성 컴포넌트 (Components)

- `LoadingState`, `ErrorState`, `EmptyState` (`@tounsoo/giwa`) — 로딩 자리 표시자, 재시도 오류 경고, 빈 상태 안내
- `PageHeader`, `StatusBadge`, `GiwaProvider` (`@tounsoo/giwa`)
- `Stack.Root`, `Button.Root` (`@tounsoo/giwa` 재내보내기 프리미티브)

## 마이크로카피 (Microcopy)

- **초기 빈 상태**("첫 용어를 추가하세요")와 **검색/필터 결과 없음**("조건에 맞는 용어가 없습니다" + 필터 초기화 버튼)을 구분합니다.
- 오류 메시지는 상태 코드만 노출하지 말고 사용자 영향과 복구 방법을 안내합니다("번역 동기화 서버에 연결할 수 없습니다. 다시 시도해 주세요.").
- 기본 한국어 UI 문자열은 `useGiwa().strings` (`loading`, `empty`, `retry`, `noResults`)를 사용합니다.

## 접근성 (Accessibility)

- `<LoadingState>`는 포커스를 가두지 않으면서 `role="status"`, `aria-live="polite"`, `aria-busy="true"`를 제공합니다.
- `<ErrorState>`는 `role="alert"`와 포커스 가능한 기본 재시도 버튼을 제공합니다.
- `<EmptyState>`는 주변 제목 계층에 맞게 `titleAs="h2"` 또는 `"h3"`을 지정합니다.

## 반응형 동작 (Responsive behavior)

- `<LoadingState>` 스켈레톤 줄은 유동 너비와 `--giwa-layout-group` 간격으로 배치되어 데이터 로드 후 레이아웃 이동을 줄입니다.
- `<EmptyState>` 액션 버튼은 좁은 화면에서도 넘치지 않고 줄바꿈됩니다.

## 권장 / 금지 사항 (Do / Don't)

- **권장 (Do)**: 상태 전환 중에도 내비게이션과 `<PageHeader>`를 화면에 유지합니다.
- **권장 (Do)**: 사용자가 해결할 수 있는 상태에는 명확한 다음 행동(`필터 초기화`, `다시 시도`, `항목 추가`)을 제공합니다.
- **금지 (Don't)**: `<EmptyState.Root>`를 직접 사용하거나(`giwa/no-raw-todae-primitive`) 지원 중단된 `actions` prop을 전달하지 않습니다 (`giwa/no-deprecated-api`).
- **금지 (Don't)**: 부분 목록 로딩을 위해 전체 화면 모달 스피너를 띄우지 않습니다.
