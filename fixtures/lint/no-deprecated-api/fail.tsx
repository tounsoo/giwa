import { ConfirmDialog, EmptyState, Text } from "@tounsoo/giwa";

export function DeprecatedProps() {
  return (
    <div>
      <Text variant="label">Kicker</Text>
      <ConfirmDialog title="Confirm" description="Proceed?" tone="primary" onConfirm={() => {}} />
      <EmptyState title="Empty" actions={<span />} />
    </div>
  );
}
