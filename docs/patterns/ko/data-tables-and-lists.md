# 데이터 테이블과 목록

다중 조건 필터링, 정렬, 행 선택과 일괄 작업, 페이지네이션을 결합한 컬렉션 조회 패턴입니다.

## 해부 구조 (Anatomy)

1. **페이지 헤더**: `<PageHeader>`가 목록 제목과 주요 생성 액션을 제공합니다.
2. **필터 바**: `<FilterBar>`의 `<Toolbar.Root>` 메뉴, 제거 가능한 `<ChipList.Root>` 배지, 전체 해제 버튼이 필터 상태를 제어합니다.
3. **데이터 테이블**: `<DataTable>`이 검색 입력, 일괄 작업 툴바(`bulkActions`), 정렬 가능한 열, `<StatusBadge>` 상태 셀, `<Pagination.Root>`, `<EmptyState>`를 제공합니다.

## 구성 컴포넌트 (Components)

- `DataTable` (`@tounsoo/giwa`) — 정렬·검색·선택·페이지네이션이 포함된 데이터 테이블
- `FilterBar` (`@tounsoo/giwa`) — 다중 패싯 필터 메뉴 및 포커스 복귀 칩 목록
- `StatusBadge`, `PageHeader`, `EmptyState`, `GiwaProvider` (`@tounsoo/giwa`)
- `Button.Root`, `Stack.Root` (`@tounsoo/giwa` 재내보내기 프리미티브)

## 마이크로카피 (Microcopy)

- 모든 `<DataTable>`은 명확한 `caption`을 제공합니다("용어집 목록", "검토 대기열").
- 결과 건수(`"전체 12건 중 4건"`, `"2개 선택됨"`)와 페이지 이동 라벨은 `GiwaProvider` 한국어 번들이 자동 처리합니다.
- 필터 결과가 0건일 때는 원인 설명과 함께 원클릭 필터 초기화 액션을 제공합니다.

## 접근성 (Accessibility)

- 주 식별 열에는 `isRowHeader: true`(`<th scope="row">`)를 지정하고, 정렬 열은 `aria-sort`를 유지합니다.
- 전체 선택·개별 행 체크박스는 `getRowLabel`과 `VisuallyHidden.Root`를 통해 스크린 리더 이름을 제공합니다.
- 마지막 필터 칩을 제거하면 `useFocusHandoff`가 첫 번째 필터 버튼으로 포커스를 자연스럽게 되돌립니다.
- 필터 결과 변경과 페이지 전환은 `useAnnouncer`가 정중하게 알립니다.

## 반응형 동작 (Responsive behavior)

- `<DataTable>`은 `<ScrollArea.Root axis="inline" focusable>`로 표를 감싸 좁은 화면에서도 전체 레이아웃을 깨뜨리지 않고 가로 스크롤을 지원합니다.
- 필터 칩과 일괄 작업 툴바는 `--giwa-layout-inline` 간격으로 여러 줄로 자연스럽게 줄바꿈됩니다.

## 권장 / 금지 사항 (Do / Don't)

- **권장 (Do)**: `selectable` 사용 시 주 식별 열에 `isRowHeader: true`와 `getRowLabel`을 함께 지정합니다.
- **권장 (Do)**: `<FilterBar>`에는 `filteredCount`와 `totalCount`를 함께 전달해 실시간 안내가 동작하게 합니다.
- **금지 (Don't)**: `sortable: true` 열에서 `sortValue`를 누락하지 않습니다.
- **금지 (Don't)**: `<FilterBar>` 외부에 중복 필터 칩 목록을 별도로 만들지 않습니다.
