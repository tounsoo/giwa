# 대화상자와 확인 흐름

삭제·폐기·권한 철회 등 되돌리기 어려운 작업을 실행하기 전에 사용자 확인을 받는 모달 패턴입니다.

## 해부 구조 (Anatomy)

1. **트리거 버튼**: 위험 작업 버튼(`variant="critical"`) 또는 보조 버튼이 확인 대화상자를 엽니다.
2. **확인 모달**: `<ConfirmDialog>`가 `Dialog.Root role="alertdialog"`, 경고 제목, 영향 설명, 안전한 취소 버튼, 구체적 확인 버튼을 렌더링합니다.
3. **완료 알림**: 확인 후 대화상자를 닫고 `<Toaster>` (`createGiwaToaster`)로 처리 결과를 알립니다.

## 구성 컴포넌트 (Components)

- `ConfirmDialog` (`@tounsoo/giwa`) — 취소 우선 포커스와 외부 클릭 닫기 차단이 적용된 `alertdialog`
- `PageHeader`, `Toaster`, `createGiwaToaster`, `GiwaProvider` (`@tounsoo/giwa`)
- `Button.Root`, `Stack.Root` (`@tounsoo/giwa` 재내보내기 프리미티브)

## 마이크로카피 (Microcopy)

- 제목은 대상과 결과를 구체적으로 밝힙니다('"부활절 2026" 설교 아카이브를 삭제할까요?').
- 설명은 영구 삭제 여부와 영향을 명시합니다("녹취 문단과 검수 기록이 모두 영구 삭제됩니다.").
- 확인 버튼은 모호한 "예/확인" 대신 구체적 동사를 사용합니다("아카이브 삭제", "토큰 폐기").

## 접근성 (Accessibility)

- 모달이 열리면 안전한 **취소** 버튼에 초기 포커스가 놓여 실수로 엔터를 눌러 삭제되는 사고를 막습니다.
- 배경 클릭으로 닫히지 않아 실수로 맥락을 잃지 않으며, `Escape` 키로 안전하게 취소할 수 있습니다.
- 닫힐 때 원래 트리거 버튼으로 포커스가 복원됩니다.

## 반응형 동작 (Responsive behavior)

- 넓은 화면에서는 중앙 모달로 여유 여백과 함께 표시되며, 모바일 화면에서는 뷰포트 여백 안에서 버튼이 겹치지 않게 정렬됩니다.

## 권장 / 금지 사항 (Do / Don't)

- **권장 (Do)**: 파괴적 작업에는 `<ConfirmDialog>`에 `confirmTone="critical"`을 반드시 지정합니다 (`giwa/confirm-dialog-tone`).
- **권장 (Do)**: 확인 완료 후 `toaster.add(...)`로 결과를 명확히 알립니다.
- **금지 (Don't)**: `<Dialog.Root role="alertdialog">`를 직접 사용하지 않습니다 (`giwa/no-raw-todae-primitive`).
- **금지 (Don't)**: 삭제·제거·철회 확인에 `confirmTone="primary"`를 사용하지 않습니다.
