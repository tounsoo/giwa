# 검색과 필터

실시간 키워드 검색, 범위 선택 목록(`OptionList`), 다중 조건 필터 바(`FilterBar`), 빈 결과 복구(`EmptyState`)를 결합한 탐색 패턴입니다.

## 해부 구조 (Anatomy)

1. **페이지 헤더**: `<PageHeader>`가 검색 대상 컬렉션 제목과 설명을 제공합니다.
2. **검색 입력과 범위 선택**: `<FormField>` 내부의 제어형 `<Field.TextInput type="search">`와 `<OptionList.Root>` 범위 선택기를 배치합니다(`@tounsoo/todae@0.13.0`에서는 `Combobox` 대신 `OptionList` 프리미티브를 조합합니다).
3. **패싯 필터 바**: `<FilterBar>`가 드롭다운 필터 메뉴, 제거 가능한 칩, 전체 해제 버튼, 결과 건수 안내를 제공합니다.
4. **결과 목록과 빈 상태 복구**: `<Card.Root>`와 `<StatusBadge>`로 항목을 렌더링하고, 결과가 0건이면 `<EmptyState>`가 원클릭 초기화 버튼을 제공합니다.

## 구성 컴포넌트 (Components)

- `FormField` (`@tounsoo/giwa`) — 라벨이 연결된 검색 입력(`Field.TextInput`)
- `FilterBar` (`@tounsoo/giwa`) — 다중 패싯 메뉴·칩·포커스 복귀 관리
- `PageHeader`, `StatusBadge`, `EmptyState`, `Text`, `GiwaProvider` (`@tounsoo/giwa`)
- `Field.TextInput`, `OptionList`, `Card`, `Button.Root`, `Stack.Root` (`@tounsoo/todae`)

## 마이크로카피 (Microcopy)

- 검색 입력 라벨은 대상을 명확히 적습니다("설교·용어 검색").
- `<FilterBar filteredCount={...} totalCount={...} />`로 현재 일치 건수를 일관되게 표시합니다.
- 검색어와 필터 조합으로 결과가 0건이면 원인과 함께 "검색 및 필터 초기화" 버튼을 제공합니다.

## 접근성 (Accessibility)

- `<OptionList.Root>`에는 `aria-label`을 지정해 방향키·Enter/Space 탐색이 가능하도록 합니다.
- `<FilterBar>`는 `useAnnouncer`로 결과 건수 변화를 알리고 마지막 칩 제거 시 첫 필터 버튼으로 포커스를 되돌립니다.
- 검색 제어 영역과 결과 목록은 의미 있는 랜드마크(`<section>`, `<main>`)로 구분합니다.

## 반응형 동작 (Responsive behavior)

- 검색 입력과 필터 바를 `<Stack.Root gap="normal">`로 세로 배치해 모바일 화면에서도 겹치지 않도록 합니다.
- 활성 필터 칩 목록은 `--todae-giwa-layout-tight` 간격으로 자동 줄바꿈됩니다.

## 권장 / 금지 사항 (Do / Don't)

- **권장 (Do)**: 검색어, 범위 선택, 패싯 필터를 하나의 파생 배열로 계산해 건수 불일치를 방지합니다.
- **권장 (Do)**: `<EmptyState>` 액션에서 검색어와 필터 상태를 함께 초기화합니다.
- **금지 (Don't)**: 라벨 없는 검색 입력을 두거나 `<FilterBar>` 외부에 중복 칩 목록을 만들지 않습니다.
- **금지 (Don't)**: 존재하지 않는 `Combobox` 내보내기를 가정하지 말고 공개된 `OptionList` + `FilterBar` 조합을 사용합니다.
