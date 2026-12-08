# 내비게이션과 앱 셸

반응형 사이드바/드로어 전환, 본문 건너뛰기 링크, 헤더 유틸리티, 랜드마크 구조를 갖춘 다중 뷰 작업공간 패턴입니다.

## 해부 구조 (Anatomy)

1. **본문 건너뛰기 링크**: 포커스 가능한 `<VisuallyHidden.Root focusable>` 링크가 `<main tabindex="-1">`로 바로 이동합니다.
2. **상단 글로벌 헤더**: 사이드바 토글 `<IconButton>`, 브랜드 표식, 오른쪽 `headerActions` 유틸리티 영역으로 구성됩니다.
3. **데스크톱 사이드바(`Splitter`)**: 크기 조절·접기 가능한 패널 안에 `<Nav.Root>` 그룹과 현재 경로 링크를 배치합니다.
4. **좁은 화면 드로어(`Drawer`)**: 동일한 헤더 토글 버튼이 모달 드로어를 열고 닫힐 때 포커스를 원래 버튼으로 복원합니다.
5. **작업 영역**: 단일 `<main>` 랜드마크 안에 `<PageHeader>`와 화면 콘텐츠를 렌더링합니다.

## 구성 컴포넌트 (Components)

- `AppShell` (`@tounsoo/giwa`) — 건너뛰기 링크, Splitter, Drawer, 헤더 토글이 결합된 셸 프레임
- `IconButton` (`@tounsoo/giwa`) — 필수 `aria-label`을 강제하는 아이콘 버튼
- `StatusBadge`, `PageHeader`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)
- `Nav.Root`, `Nav.Group`, `Nav.Item`, `Nav.Link` (`@tounsoo/giwa` 재내보내기 프리미티브)

## 마이크로카피 (Microcopy)

- 내비게이션 그룹 제목은 1~2어절로 짧게 유지합니다("작업공간", "관리").
- 현재 선택한 메뉴 레이블은 대상 화면의 `<PageHeader title>`과 일치시켜 방향 감각을 유지합니다.
- 셸 기본 라벨(`strings.navigation`, `strings.navigationDrawer`, `strings.resizeNavigation`, `strings.skipToContent`)은 한국어로 자동 제공됩니다.

## 접근성 (Accessibility)

- 데스크톱 토글 버튼은 `aria-controls`와 `aria-expanded`를 제공하고, 모바일 드로어 트리거는 `aria-haspopup="dialog"`와 `restoreFocusRef`를 연결합니다.
- 현재 활성화된 `<Nav.Link>`는 `aria-current="page"`를 설정합니다.
- `<IconButton>`에는 반드시 설명적인 `aria-label`을 지정합니다 (`giwa/icon-button-label`).

## 반응형 동작 (Responsive behavior)

- `narrowBreakpoint` (`(min-width: 48rem)`) 이상에서는 `180px–360px` 범위에서 크기 조절이 가능한 `Splitter` 사이드바로 동작합니다.
- 기준 너비 미만에서는 분할 패널 대신 `Drawer.Root side="start"` 오버레이로 전환됩니다.

## 권장 / 금지 사항 (Do / Don't)

- **권장 (Do)**: `AppShell`의 `sidebar` 슬롯에는 `Nav.Root` -> `Nav.Group` -> `Nav.Item` -> `Nav.Link` 구조를 사용합니다 (`Nav.List`가 아님).
- **권장 (Do)**: 헤더 유틸리티 아이콘에는 항상 `<IconButton aria-label="..." icon={...} />`를 사용합니다.
- **금지 (Don't)**: `AppShell` 자식 내부에 또 다른 `<main>` 랜드마크를 중첩하지 않습니다.
- **금지 (Don't)**: 아이콘만 있는 `<Button.Root>` + `<Button.Icon>`을 직접 작성하지 않습니다 (`giwa/no-raw-todae-primitive`).
