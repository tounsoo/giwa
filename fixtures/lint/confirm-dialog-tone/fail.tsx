import { ConfirmDialog } from "@tounsoo/giwa";

export function DestructiveConfirm() {
  return (
    <>
      <ConfirmDialog
        open
        title="Delete record?"
        description="Permanent."
        onConfirm={() => {}}
      />
      <ConfirmDialog
        open
        title="Remove member?"
        description="Permanent."
        confirmTone="primary"
        onConfirm={() => {}}
      />
    </>
  );
}
