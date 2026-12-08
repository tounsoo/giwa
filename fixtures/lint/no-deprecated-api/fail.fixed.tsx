import { ConfirmDialog, EmptyState, Text } from "@tounsoo/giwa";

export function DeprecatedProps() {
  return (
    <div>
      <Text textRole="label">Kicker</Text>
      <ConfirmDialog title="Confirm" description="Proceed?" confirmTone="primary" onConfirm={() => {}} />
      <EmptyState title="Empty" action={<span />} />
    </div>
  );
}
