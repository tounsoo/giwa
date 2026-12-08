import { ConfirmDialog } from "@tounsoo/giwa";

export function DestructiveConfirm() {
  return (
    <>
      <ConfirmDialog confirmTone="critical"
        open
        title="Delete record?"
        description="Permanent."
        onConfirm={() => {}}
      />
      <ConfirmDialog
        open
        title="Remove member?"
        description="Permanent."
        confirmTone="critical"
        onConfirm={() => {}}
      />
    </>
  );
}
