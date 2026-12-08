import { ConfirmDialog } from "@tounsoo/giwa";

export function SafeConfirms() {
  return (
    <>
      <ConfirmDialog
        open
        title="Delete record?"
        description="Permanent."
        confirmTone="critical"
        onConfirm={() => {}}
      />
      <ConfirmDialog
        open
        title="Publish post?"
        description="Visible immediately."
        confirmTone="primary"
        onConfirm={() => {}}
      />
    </>
  );
}
